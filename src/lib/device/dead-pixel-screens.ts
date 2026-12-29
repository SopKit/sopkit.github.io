/**
 * Test screens for the dead pixel test, and the geometry of its patterns.
 * All sizes are device pixels.
 */

export type Rgb = readonly [number, number, number];

export type PatternKind = "checkerboard" | "checkerboard-inverted" | "grid" | "gradient";

export interface TestScreen {
	id: string;
	name: string;
	/** Flat colour, or the background under a pattern. */
	color: Rgb;
	pattern?: PatternKind;
	/** What to look for while this screen is up. */
	lookFor: string;
}

export const COLOR_SCREENS: readonly TestScreen[] = [
	{ id: "black", name: "Black", color: [0, 0, 0], lookFor: "Any lit dot is a stuck or hot pixel. Glow at the edges is backlight bleed." },
	{ id: "white", name: "White", color: [255, 255, 255], lookFor: "Black or coloured dots are pixels that are partly or fully off." },
	{ id: "red", name: "Red", color: [255, 0, 0], lookFor: "A black dot has no working red part." },
	{ id: "green", name: "Green", color: [0, 255, 0], lookFor: "A black dot has no working green part." },
	{ id: "blue", name: "Blue", color: [0, 0, 255], lookFor: "A black dot has no working blue part." },
	{ id: "cyan", name: "Cyan", color: [0, 255, 255], lookFor: "A white dot has red stuck on." },
	{ id: "magenta", name: "Magenta", color: [255, 0, 255], lookFor: "A white dot has green stuck on." },
	{ id: "yellow", name: "Yellow", color: [255, 255, 0], lookFor: "A white dot has blue stuck on." },
	{ id: "grey", name: "50% grey", color: [128, 128, 128], lookFor: "Both bright and dark dots show here, along with stains and tinted patches." },
];

export const PATTERN_SCREENS: readonly TestScreen[] = [
	{ id: "checkerboard", name: "Checkerboard", color: [0, 0, 0], pattern: "checkerboard", lookFor: "Squares of one pixel. It should look like even grey; waves or blur mean the picture is being scaled." },
	{ id: "checkerboard-inverted", name: "Checkerboard, swapped", color: [0, 0, 0], pattern: "checkerboard-inverted", lookFor: "The same squares with black and white swapped, so every pixel is tested both ways." },
	{ id: "grid", name: "Grid", color: [0, 0, 0], pattern: "grid", lookFor: "Lines one pixel wide should be equally sharp everywhere, and a line should touch all four edges." },
	{ id: "gradient", name: "Gradients", color: [0, 0, 0], pattern: "gradient", lookFor: "Grey, red, green and blue ramps. Wide, visible steps are banding." },
	{ id: "uniformity-dark", name: "Uniformity, dark grey", color: [26, 26, 26], lookFor: "Look from a normal distance for brighter clouds, darker corners and vertical bands." },
	{ id: "uniformity-light", name: "Uniformity, light grey", color: [191, 191, 191], lookFor: "Look for dirty-looking patches and areas tinted pink, yellow or green." },
];

export const TEST_SCREENS: readonly TestScreen[] = [...COLOR_SCREENS, ...PATTERN_SCREENS];

export function stepScreen(index: number, by: number, count = TEST_SCREENS.length): number {
	return (((index + by) % count) + count) % count;
}

export type StageAction = { type: "step"; by: 1 | -1 } | { type: "go"; index: number } | { type: "exit" } | { type: "hint" };

/** Keyboard control while a test screen is up. */
export function actionForKey(key: string): StageAction | null {
	switch (key) {
		case "ArrowRight":
		case "ArrowDown":
		case "PageDown":
		case "Enter":
		case " ":
			return { type: "step", by: 1 };
		case "ArrowLeft":
		case "ArrowUp":
		case "PageUp":
		case "Backspace":
			return { type: "step", by: -1 };
		case "Home":
			return { type: "go", index: 0 };
		case "End":
			return { type: "go", index: TEST_SCREENS.length - 1 };
		case "Escape":
			return { type: "exit" };
		case "h":
		case "H":
			return { type: "hint" };
		default:
			return /^[1-9]$/.test(key) ? { type: "go", index: Number(key) - 1 } : null;
	}
}

export const cssColor = ([r, g, b]: Rgb) => `rgb(${r}, ${g}, ${b})`;

/** Left/top positions of one-pixel lines: every `spacing` pixels, plus the last row or column. */
export function gridLines(size: number, spacing: number): number[] {
	const lines: number[] = [];
	for (let at = 0; at < size - 1; at += spacing) lines.push(at);
	if (size > 0) lines.push(size - 1);
	return lines;
}

export interface GradientStep {
	level: number;
	start: number;
	end: number;
}

/** Splits a width into the 256 levels an 8-bit channel has, with no gaps or overlaps. */
export function gradientSteps(width: number, levels = 256): GradientStep[] {
	const steps: GradientStep[] = [];
	for (let i = 0; i < levels; i++) {
		const start = Math.round((i * width) / levels);
		const end = Math.round(((i + 1) * width) / levels);
		if (end > start) steps.push({ level: Math.round((i * 255) / (levels - 1)), start, end });
	}
	return steps;
}

const GRID_SPACING = 32;

/** Draws a pattern so that one canvas pixel is one pattern pixel. */
export function drawPattern(ctx: CanvasRenderingContext2D, kind: PatternKind, width: number, height: number): void {
	ctx.fillStyle = "#000";
	ctx.fillRect(0, 0, width, height);
	if (kind === "grid") {
		ctx.fillStyle = "#fff";
		for (const x of gridLines(width, GRID_SPACING)) ctx.fillRect(x, 0, 1, height);
		for (const y of gridLines(height, GRID_SPACING)) ctx.fillRect(0, y, width, 1);
		return;
	}
	if (kind === "gradient") {
		const ramps: ((level: number) => Rgb)[] = [(v) => [v, v, v], (v) => [v, 0, 0], (v) => [0, v, 0], (v) => [0, 0, v]];
		ramps.forEach((ramp, row) => {
			const top = Math.round((row * height) / ramps.length);
			const bottom = Math.round(((row + 1) * height) / ramps.length);
			for (const { level, start, end } of gradientSteps(width)) {
				ctx.fillStyle = cssColor(ramp(level));
				ctx.fillRect(start, top, end - start, bottom - top);
			}
		});
		return;
	}
	const tile = document.createElement("canvas");
	tile.width = 2;
	tile.height = 2;
	const tileCtx = tile.getContext("2d");
	tileCtx.fillStyle = "#fff";
	const shift = kind === "checkerboard" ? 0 : 1;
	tileCtx.fillRect(shift, 0, 1, 1);
	tileCtx.fillRect(1 - shift, 1, 1, 1);
	ctx.fillStyle = ctx.createPattern(tile, "repeat");
	ctx.fillRect(0, 0, width, height);
}
