/** Helpers for the Image Vectorizer: get pixels ready for tracing and tidy the traced SVG. */

export type PaletteColor = { r: number; g: number; b: number; a: number };

/** Below this opacity a pixel counts as empty; at or above it, as solid. SVG fills made here are one or the other. */
const SOLID_FROM = 128;

/**
 * Makes every pixel fully solid or fully empty, in place, and returns only the solid ones.
 * Without this an empty background is averaged with a dark colour: the background fills in and that colour turns see-through.
 */
export function hardenAlpha(data: Uint8ClampedArray): { solid: Uint8ClampedArray<ArrayBuffer>; empty: number } {
	const solid = new Uint8ClampedArray(data.length);
	let used = 0;
	for (let i = 0; i < data.length; i += 4) {
		if (data[i + 3] < SOLID_FROM) {
			data.fill(0, i, i + 4);
			continue;
		}
		data[i + 3] = 255;
		solid.set(data.subarray(i, i + 4), used);
		used += 4;
	}
	return { solid: solid.slice(0, used), empty: (data.length - used) / 4 };
}

/** The colours to trace with, plus one empty entry when the picture has see-through parts. */
export function tracePalette(colors: number[][], hasEmpty: boolean): PaletteColor[] {
	const palette = colors.map(([r, g, b]) => ({ r, g, b, a: 255 }));
	if (hasEmpty) palette.push({ r: 0, g: 0, b: 0, a: 0 });
	return palette;
}

type Rgb = number[];
const distance = (a: Rgb, b: Rgb) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

function distanceToMix(color: Rgb, a: Rgb, b: Rgb): number {
	const along = [0, 1, 2].map((k) => b[k] - a[k]);
	const length = along.reduce((sum, v) => sum + v * v, 0);
	const t = length ? Math.min(1, Math.max(0, along.reduce((sum, v, k) => sum + v * (color[k] - a[k]), 0) / length)) : 0;
	return distance(color, along.map((v, k) => a[k] + v * t));
}

/** Largest distance (out of 441) at which a colour still counts as a shade of another, or as a blend of two. */
const SHADE = 24;
/** A colour that seldom touches itself on all four sides sits on edges only. */
const EDGE_SHARE = 0.15;

/**
 * Smooth edges hold in-between shades. Traced as colours of their own they become hundreds of slivers around each shape.
 * A colour goes only if it sits on edges AND is a shade or a blend of colours that fill areas, so thin lines keep theirs.
 */
export function dropEdgeColors(data: Uint8ClampedArray, width: number, colors: Rgb[]): Rgb[] {
	const pixels = data.length / 4;
	const nearest = new Int16Array(pixels).fill(-1);
	for (let i = 0; i < pixels; i++) {
		if (!data[i * 4 + 3]) continue;
		let best = Infinity;
		for (let c = 0; c < colors.length; c++) {
			const gap = (data[i * 4] - colors[c][0]) ** 2 + (data[i * 4 + 1] - colors[c][1]) ** 2 + (data[i * 4 + 2] - colors[c][2]) ** 2;
			if (gap < best) {
				best = gap;
				nearest[i] = c;
			}
		}
	}
	const all = colors.map(() => 0);
	const inside = colors.map(() => 0);
	for (let i = 0; i < pixels; i++) {
		const c = nearest[i];
		if (c < 0) continue;
		all[c]++;
		const x = i % width;
		if (x > 0 && x < width - 1 && nearest[i - 1] === c && nearest[i + 1] === c && nearest[i - width] === c && nearest[i + width] === c) inside[c]++;
	}
	const fills = colors.filter((_, c) => inside[c] >= all[c] * EDGE_SHARE && inside[c] > 0);
	return colors.filter((color, c) => {
		if (!all[c]) return false;
		if (fills.includes(color)) return true;
		return !fills.some((a) => distance(color, a) < SHADE || fills.some((b) => a !== b && distanceToMix(color, a, b) < SHADE));
	});
}

/** Drops the invisible shapes the tracer draws for empty areas, and the attribute SVG does not define. */
export function tidySvg(markup: string, width: number, height: number): string {
	return markup
		.replace(/ desc="[^"]*"/, "")
		.replace(/<path [^>]*\bopacity="0"[^>]*\/>/g, "")
		.replace(/ opacity="1"/g, "")
		.replace("<svg ", `<svg width="${width}" height="${height}" `);
}

export function countShapes(svg: string): { shapes: number; colors: number } {
	const fills = [...svg.matchAll(/<path fill="([^"]+)"/g)].map((match) => match[1]);
	return { shapes: fills.length, colors: new Set(fills).size };
}
