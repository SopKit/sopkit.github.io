/**
 * @file src/lib/image/palette.ts
 * @description Reduces a picture to a limited number of colors. Pure code: the
 * quantizer (gifenc) is passed in, so a worker and the unit tests use the same
 * functions.
 */

export type PaletteColor = [red: number, green: number, blue: number, alpha: number];

/** The part of gifenc this file needs. */
export type Quantizer = (rgba: Uint8ClampedArray, colors: number, options: { format: "rgb565" | "rgb444" | "rgba4444" }) => number[][];

export interface ReducedColors {
	palette: PaletteColor[];
	/** Position in `palette` for each pixel. */
	indexes: Uint8Array;
	/** True when the picture had no more colors than asked for, so not one pixel changed. */
	exact: boolean;
	/** True when half see-through edge pixels were made fully solid or fully clear. */
	hardEdges: boolean;
}

/** Up to this many colors, shades of see-through would take the places the visible colors need. */
const HARD_EDGES_UP_TO = 32;

/** Every fully transparent pixel counts as the same color, whatever is stored under it. */
const pack = (rgba: Uint8ClampedArray, p: number): number =>
	rgba[p + 3] === 0 ? 0 : ((rgba[p] << 24) | (rgba[p + 1] << 16) | (rgba[p + 2] << 8) | rgba[p + 3]) >>> 0;

const unpack = (color: number): PaletteColor => [color >>> 24, (color >>> 16) & 255, (color >>> 8) & 255, color & 255];

/** Different colors in the picture, with how often each occurs. Null as soon as there are more than `limit`. */
export function distinctColors(rgba: Uint8ClampedArray, limit: number): Map<number, number> | null {
	const seen = new Map<number, number>();
	for (let p = 0; p < rgba.length; p += 4) {
		const color = pack(rgba, p);
		const count = seen.get(color);
		if (count === undefined && seen.size === limit) return null;
		seen.set(color, (count ?? 0) + 1);
	}
	return seen;
}

/**
 * The quantizer groups colors on a grid before it merges them, and the time
 * grows with the square of the groups in use. The finer 5-6-5 grid has no
 * alpha, and a photo full of noise would keep it busy for a minute.
 */
function crowded(rgba: Uint8ClampedArray): boolean {
	const used = new Uint8Array(1 << 16);
	let groups = 0;
	for (let p = 0; p < rgba.length; p += 4) {
		const group = ((rgba[p] >> 3) << 11) | ((rgba[p + 1] >> 2) << 5) | (rgba[p + 2] >> 3);
		if (used[group]) continue;
		used[group] = 1;
		if (++groups > 9000) return true;
	}
	return false;
}

function hasSoftEdges(rgba: Uint8ClampedArray): boolean {
	for (let p = 3; p < rgba.length; p += 4) if (rgba[p] > 0 && rgba[p] < 255) return true;
	return false;
}

function withHardEdges(rgba: Uint8ClampedArray): Uint8ClampedArray {
	const hard = rgba.slice();
	for (let p = 3; p < hard.length; p += 4) hard[p] = hard[p] < 128 ? 0 : 255;
	return hard;
}

function choosePalette(rgba: Uint8ClampedArray, colors: number, quantize: Quantizer): PaletteColor[] {
	let clear = 0;
	let partial = 0;
	for (let p = 3; p < rgba.length; p += 4) {
		if (rgba[p] === 0) clear++;
		else if (rgba[p] < 255) partial++;
	}
	const visible = new Uint8ClampedArray(rgba.length - clear * 4);
	for (let p = 0, to = 0; p < rgba.length; p += 4) {
		if (rgba[p + 3] === 0) continue;
		visible.set(rgba.subarray(p, p + 4), to);
		to += 4;
	}
	const room = clear > 0 ? colors - 1 : colors;
	const format = partial > 0 ? "rgba4444" : crowded(visible) ? "rgb444" : "rgb565";
	const chosen = quantize(visible, room, { format }).map(([r, g, b, a = 255]): PaletteColor => [r, g, b, a]);
	return clear > 0 ? [[0, 0, 0, 0], ...chosen] : chosen;
}

/**
 * Picks at most `colors` colors and gives each pixel the closest one. With
 * `dither` the rounding error is handed to the neighboring pixels
 * (Floyd-Steinberg), which hides bands in skies and skin at the cost of a fine
 * grain and a somewhat larger file.
 */
export function reduceColors(
	original: Uint8ClampedArray,
	width: number,
	colors: number,
	dither: boolean,
	quantize: Quantizer,
): ReducedColors {
	if (!Number.isInteger(colors) || colors < 2 || colors > 256) throw new Error("Enter 2 to 256 colors.");
	const pixels = original.length / 4;
	const indexes = new Uint8Array(pixels);
	let already = distinctColors(original, colors);
	const hardEdges = already === null && colors <= HARD_EDGES_UP_TO && hasSoftEdges(original);
	const rgba = hardEdges ? withHardEdges(original) : original;
	if (hardEdges) already = distinctColors(rgba, colors);
	if (already) {
		const order = new Map([...already.keys()].map((color, index) => [color, index]));
		for (let i = 0; i < pixels; i++) indexes[i] = order.get(pack(rgba, i * 4)) ?? 0;
		return { palette: [...order.keys()].map(unpack), indexes, exact: !hardEdges, hardEdges };
	}

	const palette = choosePalette(rgba, colors, quantize);
	const clearIndex = palette[0][3] === 0 ? 0 : -1;
	const nearest = (r: number, g: number, b: number, a: number): number => {
		let best = 0;
		let least = Number.POSITIVE_INFINITY;
		for (let i = clearIndex + 1; i < palette.length; i++) {
			const color = palette[i];
			const [dr, dg, db, da] = [r - color[0], g - color[1], b - color[2], a - color[3]];
			const distance = 2 * dr * dr + 4 * dg * dg + 3 * db * db + 4 * da * da;
			if (distance < least) {
				least = distance;
				best = i;
			}
		}
		return best;
	};
	// Six bits a color channel and four for alpha: close enough for the eye, and each group is searched once.
	const known = new Int16Array(1 << 22).fill(-1);
	const lookup = (r: number, g: number, b: number, a: number): number => {
		const key = ((r >> 2) << 16) | ((g >> 2) << 10) | ((b >> 2) << 4) | (a >> 4);
		if (known[key] < 0) known[key] = nearest(r, g, b, a);
		return known[key];
	};

	const clamp = (value: number) => (value < 0 ? 0 : value > 255 ? 255 : Math.round(value));
	let here = new Float32Array((width + 2) * 3);
	let below = new Float32Array((width + 2) * 3);
	for (let i = 0; i < pixels; i++) {
		const p = i * 4;
		const x = i % width;
		if (x === 0 && i > 0) {
			[here, below] = [below, here];
			below.fill(0);
		}
		if (rgba[p + 3] === 0) {
			indexes[i] = Math.max(0, clearIndex);
			continue;
		}
		const e = (x + 1) * 3;
		const wanted = dither ? [clamp(rgba[p] + here[e]), clamp(rgba[p + 1] + here[e + 1]), clamp(rgba[p + 2] + here[e + 2])] : [rgba[p], rgba[p + 1], rgba[p + 2]];
		const index = lookup(wanted[0], wanted[1], wanted[2], rgba[p + 3]);
		indexes[i] = index;
		if (!dither) continue;
		for (let c = 0; c < 3; c++) {
			const error = wanted[c] - palette[index][c];
			here[e + 3 + c] += (error * 7) / 16;
			below[e - 3 + c] += (error * 3) / 16;
			below[e + c] += (error * 5) / 16;
			below[e + 3 + c] += error / 16;
		}
	}
	return { palette, indexes, exact: false, hardEdges };
}

/** Pixels again, four bytes each, from the reduced form. */
export function paint({ palette, indexes }: Pick<ReducedColors, "palette" | "indexes">): Uint8ClampedArray {
	const rgba = new Uint8ClampedArray(indexes.length * 4);
	for (let i = 0; i < indexes.length; i++) rgba.set(palette[indexes[i]], i * 4);
	return rgba;
}

export interface PaletteShare {
	/** "#1E40AF", with two more digits when the color is partly see-through. */
	hex: string;
	/** Share of all pixels, 0 to 1. */
	share: number;
}

/** The colors in use, most common first. */
export function paletteShares({ palette, indexes }: Pick<ReducedColors, "palette" | "indexes">): PaletteShare[] {
	const counts = new Uint32Array(palette.length);
	for (const index of indexes) counts[index]++;
	return palette
		.map(([r, g, b, a], index) => ({
			hex: `#${[r, g, b, ...(a < 255 ? [a] : [])].map((part) => part.toString(16).padStart(2, "0")).join("")}`.toUpperCase(),
			share: counts[index] / indexes.length,
		}))
		.filter(({ share }) => share > 0)
		.sort((one, two) => two.share - one.share);
}
