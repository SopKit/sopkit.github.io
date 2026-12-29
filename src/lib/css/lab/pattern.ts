import { contrast, num, ratio, round, rule, str, svgUrl, type LabDefinition, type LabImage, type LabNote, type LabValues } from "./core";

interface PatternSettings {
	/** Distance from one repeat to the next in px. */
	size: number;
	/** Dot size or line width in px. */
	weight: number;
	angle: number;
	color: string;
}

interface PatternKind {
	label: string;
	/** What the weight means for this pattern; none when it has no effect. */
	weight?: string;
	angle?: boolean;
	/** background-image and friends. */
	css: (settings: PatternSettings) => Record<string, string>;
	/** One SVG <pattern> per layer, for the drawing. */
	svg: (settings: PatternSettings, width: number, height: number) => Tile[];
}

interface Tile {
	width: number;
	height: number;
	body: string;
	transform?: string;
}

const tile = (width: number, height: number, body: string): Tile => ({ width, height, body });
const attrs = 'fill="none" stroke-linecap="square"';

/** Where a CSS linear gradient begins, so that a drawing of the same size has its stripes in the same place. */
export function gradientStart(angle: number, width: number, height: number) {
	const turn = (angle * Math.PI) / 180;
	const [x, y] = [Math.sin(turn), -Math.cos(turn)];
	const length = Math.abs(width * x) + Math.abs(height * y);
	return { x: width / 2 - (x * length) / 2, y: height / 2 - (y * length) / 2, length };
}

const stripeCss = ({ size, weight, color }: PatternSettings, angle: number) =>
	`repeating-linear-gradient(${angle}deg, ${color} 0 ${round(weight)}px, transparent ${round(weight)}px ${round(size)}px)`;

function stripeTile({ size, weight, color }: PatternSettings, angle: number, width: number, height: number): Tile {
	const start = gradientStart(angle, width, height);
	return { ...tile(size, size, `<rect width="${round(weight)}" height="${size}" fill="${color}"/>`), transform: `translate(${round(start.x)} ${round(start.y)}) rotate(${angle - 90})` };
}

/** The same path in the tile above and below as well, so a thick line that leaves the tile comes back in. */
function lineTile(width: number, height: number, path: string, { weight, color }: PatternSettings): Tile {
	const copies = [-height, 0, height].map((shift) => `<path transform="translate(0 ${shift})" d="${path}"/>`).join("");
	return tile(width, height, `<g ${attrs} stroke="${color}" stroke-width="${round(weight)}">${copies}</g>`);
}

const tileSvg = ({ width, height, body }: Tile) => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${body}</svg>`;

const drawn = (build: (settings: PatternSettings) => Tile): Pick<PatternKind, "css" | "svg"> => ({
	css: (settings) => ({ "background-image": svgUrl(tileSvg(build(settings))) }),
	svg: (settings) => [build(settings)],
});

const square = (size: number) => `${round(size)}px ${round(size)}px`;
/** A soft half pixel at the edge keeps small dots round. */
const dot = ({ weight, color }: PatternSettings) => `radial-gradient(circle, ${color} ${round(weight / 2)}px, transparent ${round(weight / 2 + 0.5)}px)`;
const circle = (x: number, y: number, { weight, color }: PatternSettings) => `<circle cx="${x}" cy="${y}" r="${round(weight / 2 + 0.25)}" fill="${color}"/>`;

export const PATTERNS: Record<string, PatternKind> = {
	dots: {
		label: "Dots",
		weight: "Dot size",
		css: (s) => ({ "background-image": dot(s), "background-size": square(s.size) }),
		svg: (s) => [tile(s.size, s.size, circle(s.size / 2, s.size / 2, s))],
	},
	polka: {
		label: "Polka dots, every second row shifted",
		weight: "Dot size",
		css: (s) => ({
			"background-image": `${dot(s)},\n    ${dot(s)}`,
			"background-position": `0 0, ${square(s.size / 2)}`,
			"background-size": square(s.size),
		}),
		svg: (s) => [
			tile(
				s.size,
				s.size,
				[
					[s.size / 2, s.size / 2],
					[0, 0],
					[s.size, 0],
					[0, s.size],
					[s.size, s.size],
				]
					.map(([x, y]) => circle(x, y, s))
					.join(""),
			),
		],
	},
	grid: {
		label: "Grid lines",
		weight: "Line width",
		css: (s) => ({
			"background-image": `linear-gradient(to right, ${s.color} ${round(s.weight)}px, transparent ${round(s.weight)}px),\n    linear-gradient(to bottom, ${s.color} ${round(s.weight)}px, transparent ${round(s.weight)}px)`,
			"background-size": square(s.size),
		}),
		svg: (s) => [tile(s.size, s.size, `<path d="M0 0H${s.size}V${round(s.weight)}H${round(s.weight)}V${s.size}H0Z" fill="${s.color}"/>`)],
	},
	stripes: {
		label: "Stripes",
		weight: "Stripe width",
		angle: true,
		css: (s) => ({ "background-image": stripeCss(s, s.angle) }),
		svg: (s, width, height) => [stripeTile(s, s.angle, width, height)],
	},
	hatch: {
		label: "Crossed lines",
		weight: "Line width",
		angle: true,
		css: (s) => ({ "background-image": `${stripeCss(s, s.angle)},\n    ${stripeCss(s, (s.angle + 90) % 360)}` }),
		svg: (s, width, height) => [stripeTile(s, s.angle, width, height), stripeTile(s, (s.angle + 90) % 360, width, height)],
	},
	checks: {
		label: "Checkerboard",
		css: (s) => ({ "background-image": `conic-gradient(${s.color} 25%, transparent 0 50%, ${s.color} 0 75%, transparent 0)`, "background-size": square(s.size * 2) }),
		svg: (s) => [tile(s.size * 2, s.size * 2, `<path d="M${s.size} 0H${s.size * 2}V${s.size}H0V${s.size * 2}H${s.size}Z" fill="${s.color}"/>`)],
	},
	waves: {
		label: "Waves",
		weight: "Line width",
		...drawn((s) => {
			const [quarter, half, height] = [s.size / 4, s.size / 2, Math.max(2, Math.round(s.size / 2))];
			const middle = height / 2;
			return lineTile(s.size, height, `M${-half} ${middle}q${quarter} ${round(height / 2)} ${half} 0t${half} 0t${half} 0t${half} 0`, s);
		}),
	},
	zigzag: {
		label: "Zigzag",
		weight: "Line width",
		...drawn((s) => {
			const height = Math.max(2, Math.round(s.size / 2));
			const [low, high, half] = [round(height * 0.75), round(height * 0.25), s.size / 2];
			return lineTile(s.size, height, `M${-half} ${high}L0 ${low}L${half} ${high}L${s.size} ${low}L${s.size + half} ${high}`, s);
		}),
	},
	triangles: {
		label: "Triangles",
		...drawn((s) => {
			const height = Math.max(2, Math.round(s.size * 0.866));
			return tile(s.size, height, `<path d="M${s.size / 2} 0L${s.size} ${height}H0Z" fill="${s.color}"/>`);
		}),
	},
	honeycomb: {
		label: "Honeycomb",
		weight: "Line width",
		...drawn((s) => {
			const height = Math.max(3, Math.round(s.size * 1.732));
			const [side, middle] = [height / 3, s.size / 2];
			const at = (y: number) => round(y * side);
			return lineTile(s.size, height, `M0 ${at(0.5)}L${middle} 0L${s.size} ${at(0.5)}V${at(1.5)}L${middle} ${at(2)}L0 ${at(1.5)}ZM${middle} ${at(2)}V${at(3)}`, s);
		}),
	},
	plus: {
		label: "Plus signs",
		weight: "Line width",
		...drawn((s) => {
			const [middle, arm] = [s.size / 2, round(s.size / 5)];
			return tile(s.size, s.size, `<path d="M${middle - arm} ${middle}h${arm * 2}M${middle} ${middle - arm}v${arm * 2}" stroke="${s.color}" stroke-width="${round(s.weight)}"/>`);
		}),
	},
};

function readPattern(values: LabValues): { kind: PatternKind; settings: PatternSettings } {
	const kind = PATTERNS[str(values, "pattern")] ?? PATTERNS.dots;
	const size = num(values, "size");
	return { kind, settings: { size, weight: Math.min(size, num(values, "weight")), angle: num(values, "angle"), color: str(values, "color") } };
}

export const pattern: LabDefinition = {
	id: "pattern-generator",
	title: "CSS pattern",
	wide: true,
	fields: [
		{ kind: "choice", name: "pattern", label: "Pattern", options: Object.entries(PATTERNS).map(([value, { label }]) => ({ value, label })) },
		{ kind: "range", name: "size", label: "Repeat every", min: 4, max: 200, step: 2, unit: "px" },
		{ kind: "range", name: "weight", label: "Dot size or line width", min: 1, max: 100, unit: "px", when: (values) => PATTERNS[str(values, "pattern")]?.weight !== undefined },
		{ kind: "range", name: "angle", label: "Angle", min: 0, max: 180, step: 5, unit: "°", when: (values) => PATTERNS[str(values, "pattern")]?.angle === true },
		{ kind: "color", name: "color", label: "Pattern colour" },
		{ kind: "color", name: "base", label: "Background colour" },
		{ kind: "range", name: "width", label: "Image width", min: 16, max: 4096, unit: "px", group: "export" },
		{ kind: "range", name: "height", label: "Image height", min: 16, max: 4096, unit: "px", group: "export" },
	],
	defaults: { pattern: "dots", size: 24, weight: 6, angle: 45, color: "#9c49eb", base: "#221b47", width: 1920, height: 1080 },
	presets: [
		{ name: "Dots", values: {} },
		{ name: "Graph paper", values: { pattern: "grid", size: 24, weight: 1, color: "#bfdbfe", base: "#ffffff" } },
		{ name: "Candy stripes", values: { pattern: "stripes", size: 40, weight: 20, color: "#fda4af", base: "#fff1f2" } },
		{ name: "Polka dots", values: { pattern: "polka", size: 60, weight: 18, color: "#ffffff", base: "#0ea5e9" } },
		{ name: "Checkerboard", values: { pattern: "checks", size: 32, color: "#111827", base: "#f9fafb" } },
		{ name: "Waves", values: { pattern: "waves", size: 48, weight: 3, color: "#38bdf8", base: "#f0f9ff" } },
		{ name: "Honeycomb", values: { pattern: "honeycomb", size: 48, weight: 3, color: "#f59e0b", base: "#fffbeb" } },
		{ name: "Triangles", values: { pattern: "triangles", size: 48, color: "#a7f3d0", base: "#ecfdf5" } },
	],
	build(values) {
		const { kind, settings } = readPattern(values);
		const base = str(values, "base");
		const declarations = kind.css(settings);
		const drawnAsSvg = declarations["background-image"].startsWith("url(");
		const css = rule(".pattern", { "background-color": base, ...declarations });
		const notes: LabNote[] = [
			{ tone: "info", text: `Pattern against background: ${ratio(contrast(settings.color, base))}. The closer to 1:1, the easier it is to read text on top.` },
			{
				tone: "info",
				text: drawnAsSvg ? "This shape cannot be made from gradients, so the code holds a small SVG tile. It needs no extra request." : "Made from CSS gradients only, without any image.",
			},
		];
		if (kind.weight && settings.weight >= settings.size) notes.unshift({ tone: "warn", text: `${kind.weight} is as large as the repeat, so there is no gap left. Lower it or raise Repeat every.` });
		return {
			css,
			html: '<div class="pattern"></div>',
			markup: '<div class="pattern">…</div>',
			stage: `.stage {\n  padding: 0;\n}\n.demo {\n  width: 100%;\n}\n.pattern {\n  height: 300px;\n}`,
			notes,
		};
	},
	image(values): LabImage {
		const { kind, settings } = readPattern(values);
		const [width, height] = [num(values, "width"), num(values, "height")];
		const layers = kind.svg(settings, width, height);
		const defs = layers
			.map((layer, index) => `<pattern id="p${index}" width="${layer.width}" height="${layer.height}" patternUnits="userSpaceOnUse"${layer.transform ? ` patternTransform="${layer.transform}"` : ""}>${layer.body}</pattern>`)
			.join("");
		const fills = layers.map((_, index) => `<rect width="100%" height="100%" fill="url(#p${index})"/>`).join("");
		return {
			name: `${str(values, "pattern")}-pattern-${width}x${height}`,
			svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs>${defs}</defs><rect width="100%" height="100%" fill="${str(values, "base")}"/>${fills}</svg>`,
			width,
			height,
		};
	},
};
