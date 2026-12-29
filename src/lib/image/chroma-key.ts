/**
 * @file src/lib/image/chroma-key.ts
 * @description Chroma key for still pictures. A pixel is judged by how much of
 * the screen's color it carries relative to its own brightness, so a wrinkled
 * or unevenly lit screen still drops out where a plain RGB distance would keep
 * the dark parts. Pure; tested in tests/unit/green-screen-remover.test.ts.
 */

export type Rgb = [number, number, number];

export interface KeyPixels {
	width: number;
	height: number;
	data: Uint8ClampedArray;
}

export interface KeyOptions {
	key: Rgb;
	/** 0 to 100. Higher removes colors that are less like the screen. */
	tolerance: number;
	/** 0 to 100. Width of the half-transparent band between kept and removed. */
	softness: number;
	/** Takes the green or blue tint out of what is kept. */
	spill: boolean;
}

const saturation = (r: number, g: number, b: number): number => {
	const max = Math.max(r, g, b);
	return max === 0 ? 0 : (max - Math.min(r, g, b)) / max;
};

/** Unit vector of a color with its gray part removed; null for grays, which have no hue to key on. */
function hueDirection([r, g, b]: Rgb): Rgb | null {
	if (saturation(r, g, b) < 0.15) return null;
	const mean = (r + g + b) / 3;
	const length = Math.hypot(r - mean, g - mean, b - mean);
	return [(r - mean) / length, (g - mean) / length, (b - mean) / length];
}

/** Amount of the screen's hue in a pixel: positive when it leans that way, zero or below for other hues. */
function hueShare(r: number, g: number, b: number, [ur, ug, ub]: Rgb): number {
	const mean = (r + g + b) / 3;
	const cr = r - mean;
	const cg = g - mean;
	const cb = b - mean;
	const along = cr * ur + cg * ug + cb * ub;
	const across = Math.hypot(cr - along * ur, cg - along * ug, cb - along * ub);
	// Half weight for the other hues: full weight would call a skin-and-screen edge pixel pure skin.
	return (along - across / 2) / Math.max(r, g, b, 1);
}

/**
 * The screen color, read from the outer edge of the picture: the median of the
 * pixels there that are clearly green or clearly blue. Null when fewer than one
 * in eight edge pixels are.
 */
export function findScreenColor({ width, height, data }: KeyPixels, wanted: "any" | "green" | "blue" = "any"): Rgb | null {
	const votes: Record<"green" | "blue", Rgb[]> = { green: [], blue: [] };
	const step = Math.max(1, Math.floor((width + height) / 1500));
	const depth = Math.max(1, Math.round(Math.min(width, height) * 0.02));
	let sampled = 0;
	const look = (x: number, y: number) => {
		const i = (y * width + x) * 4;
		if (data[i + 3] < 128) return;
		sampled++;
		const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
		if (saturation(r, g, b) < 0.25) return;
		if (g > r * 1.15 && g > b * 1.15) votes.green.push([r, g, b]);
		else if (b > r * 1.15 && b > g * 1.15) votes.blue.push([r, g, b]);
	};
	for (let inset = 0; inset < depth; inset += Math.max(1, Math.floor(depth / 4))) {
		for (let x = 0; x < width; x += step) {
			look(x, inset);
			look(x, height - 1 - inset);
		}
		for (let y = 0; y < height; y += step) {
			look(inset, y);
			look(width - 1 - inset, y);
		}
	}
	const winner = wanted === "any" ? (votes.green.length >= votes.blue.length ? votes.green : votes.blue) : votes[wanted];
	if (sampled === 0 || winner.length < sampled / 8) return null;
	const median = (channel: number) => winner.map((color) => color[channel]).sort((a, b) => a - b)[winner.length >> 1];
	return [median(0), median(1), median(2)];
}

/** Edits `pixels.data` in place and returns the share of pixels (0 to 1) that became fully transparent. */
export function applyChromaKey({ data }: KeyPixels, { key, tolerance, softness, spill }: KeyOptions): number {
	const direction = hueDirection(key);
	if (!direction) throw new Error("That color is almost gray, so it cannot be told apart by hue. Choose a stronger color.");
	const full = hueShare(key[0], key[1], key[2], direction);
	const remove = 1 - Math.min(100, Math.max(0, tolerance)) / 100;
	const keep = remove - Math.max(0.01, Math.min(100, Math.max(0, softness)) / 100);
	const strongest = key.indexOf(Math.max(...key));
	const [other, another] = [0, 1, 2].filter((channel) => channel !== strongest);
	let removed = 0;
	for (let i = 0; i < data.length; i += 4) {
		const share = hueShare(data[i], data[i + 1], data[i + 2], direction) / full;
		const alpha = Math.min(1, Math.max(0, (remove - share) / (remove - keep)));
		// Red screens are skipped: limiting red would turn skin gray.
		if (spill && strongest !== 0 && share > 0) {
			data[i + strongest] = Math.min(data[i + strongest], Math.max(data[i + other], data[i + another]));
		}
		data[i + 3] = Math.round(data[i + 3] * alpha);
		if (data[i + 3] === 0) removed++;
	}
	return removed / (data.length / 4);
}

export function parseHex(hex: string): Rgb {
	if (!/^#[\da-f]{6}$/i.test(hex)) throw new Error("Enter the color as # and six digits, for example #00b140.");
	return [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16)) as Rgb;
}
