/**
 * Output planning for signature files: how the cropped ink is placed in the
 * final image, how the SVG is written, and how a file is brought under a size
 * limit. Pure and DOM-free; encoding is passed in as a callback.
 */

import { strokeToPath, type Bounds, type InkStroke, type PathTransform, type PenOptions } from "./strokes";

/** Upload limits are read strictly: a maximum counts 1,000 bytes per KB. */
export const MAX_KB_BYTES = 1000;
/** A minimum counts 1,024 bytes per KB, so the file passes under either meaning. */
export const MIN_KB_BYTES = 1024;

export const MIN_SIDE = 20;
export const MAX_SIDE = 4000;

export interface LayoutInput {
	bounds: Bounds;
	/** Output width in pixels. */
	width: number;
	/** Output height in pixels, or null to follow the shape of the ink. */
	height: number | null;
	/** Empty border around the ink in output pixels. */
	margin: number;
}

export interface Layout extends PathTransform {
	width: number;
	height: number;
}

/** Fits the ink inside the output size without stretching, centred, inside the margin. */
export function planLayout({ bounds, width, height, margin }: LayoutInput): Layout {
	const inkW = Math.max(1e-6, bounds.maxX - bounds.minX);
	const inkH = Math.max(1e-6, bounds.maxY - bounds.minY);
	const boxW = Math.max(1, width - margin * 2);
	let scale = boxW / inkW;
	let outH: number;
	if (height === null) {
		// A tall, narrow mark would otherwise produce a needlessly huge image.
		scale = Math.min(scale, Math.max(1, MAX_SIDE - margin * 2) / inkH);
		outH = Math.max(1, Math.ceil(inkH * scale + margin * 2 - 1e-6));
	} else {
		outH = height;
		scale = Math.min(scale, Math.max(1, height - margin * 2) / inkH);
	}
	return {
		width,
		height: outH,
		scale,
		dx: (width - inkW * scale) / 2 - bounds.minX * scale,
		dy: (outH - inkH * scale) / 2 - bounds.minY * scale,
	};
}

export interface SettingsInput {
	width: string;
	height: string;
	margin: string;
	maxKb: string;
	minKb: string;
}

export interface ExportSettings {
	width: number;
	height: number | null;
	margin: number;
	maxBytes: number | null;
	minBytes: number | null;
}

/** Validates the text fields; returns a message a visitor can act on. */
export function parseSettings(input: SettingsInput): { settings: ExportSettings } | { error: string } {
	const read = (v: string) => (v.trim() === "" ? null : Number(v));
	const width = read(input.width);
	const height = read(input.height);
	const margin = read(input.margin) ?? 0;
	const maxKb = read(input.maxKb);
	const minKb = read(input.minKb);
	const badSide = (n: number) => !Number.isFinite(n) || n < MIN_SIDE || n > MAX_SIDE;
	if (width === null || badSide(width)) return { error: `Enter a width between ${MIN_SIDE} and ${MAX_SIDE} pixels.` };
	if (height !== null && badSide(height)) {
		return { error: `Enter a height between ${MIN_SIDE} and ${MAX_SIDE} pixels, or leave it empty.` };
	}
	if (!Number.isFinite(margin) || margin < 0) return { error: "Enter a margin of 0 or more pixels." };
	if (margin * 2 > Math.min(width, height ?? width) - 10) {
		return { error: "The margin leaves no room for the signature. Use a smaller margin." };
	}
	if (maxKb !== null && (!Number.isFinite(maxKb) || maxKb < 1)) return { error: "Enter a maximum file size of 1 KB or more, or leave it empty." };
	if (minKb !== null && (!Number.isFinite(minKb) || minKb < 0 || minKb > 5000)) {
		return { error: "Enter a minimum file size between 0 and 5000 KB, or leave it empty." };
	}
	const maxBytes = maxKb === null ? null : Math.floor(maxKb * MAX_KB_BYTES);
	const minBytes = minKb ? Math.ceil(minKb * MIN_KB_BYTES) : null;
	if (maxBytes !== null && minBytes !== null && minBytes > maxBytes) {
		return { error: "The minimum file size must be clearly below the maximum." };
	}
	return { settings: { width: Math.round(width), height: height === null ? null : Math.round(height), margin: Math.round(margin), maxBytes, minBytes } };
}

/** A standalone SVG whose ink is one filled path, with a transparent background. */
export function buildSvg(strokes: InkStroke[], pen: PenOptions, layout: Layout, color: string): string {
	const d = strokes.map((s) => strokeToPath(s, pen, layout)).join("");
	const fill = /^#[0-9a-f]{6}$/i.test(color) ? color : "#000000";
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${layout.width}" height="${layout.height}" viewBox="0 0 ${layout.width} ${layout.height}"><path fill="${fill}" d="${d}"/></svg>\n`;
}

/**
 * Rounds each pixel's opacity to one of `levels` steps. The ink is a single
 * colour, so fewer opacity steps is what makes a transparent PNG smaller
 * without changing its pixel size.
 */
export function quantizeAlpha(rgba: Uint8ClampedArray, levels: number): void {
	const steps = Math.max(2, levels) - 1;
	for (let i = 3; i < rgba.length; i += 4) {
		rgba[i] = Math.round((Math.round((rgba[i] / 255) * steps) / steps) * 255);
	}
}

/** The tight box around pixels with any opacity, or null for an empty image. */
export function alphaBounds(rgba: Uint8ClampedArray, width: number, height: number, threshold = 8): Bounds | null {
	let minX = width;
	let minY = height;
	let maxX = -1;
	let maxY = -1;
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			if (rgba[(y * width + x) * 4 + 3] < threshold) continue;
			if (x < minX) minX = x;
			if (x > maxX) maxX = x;
			if (y < minY) minY = y;
			if (y > maxY) maxY = y;
		}
	}
	return maxX < 0 ? null : { minX, minY, maxX: maxX + 1, maxY: maxY + 1 };
}

export interface FitResult<T> {
	file: T;
	/** The setting that produced `file`. */
	setting: number;
	fits: boolean;
}

/**
 * Highest JPEG quality (whole percent, 25-95) whose file is within `maxBytes`.
 * When even the lowest quality is too large, that file is returned with
 * `fits: false` so the caller can say so instead of shrinking the picture.
 */
export async function fitJpegQuality<T extends { size: number }>(
	encode: (quality: number) => Promise<T>,
	maxBytes: number | null,
): Promise<FitResult<T>> {
	let best = await encode(95);
	let setting = 95;
	if (maxBytes === null || best.size <= maxBytes) return { file: best, setting, fits: true };
	const floor = await encode(25);
	if (floor.size > maxBytes) return { file: floor, setting: 25, fits: false };
	best = floor;
	setting = 25;
	let low = 26;
	let high = 94;
	while (low <= high) {
		const mid = (low + high) >> 1;
		const file = await encode(mid);
		if (file.size <= maxBytes) {
			best = file;
			setting = mid;
			low = mid + 1;
		} else {
			high = mid - 1;
		}
	}
	return { file: best, setting, fits: true };
}

export const PNG_ALPHA_LEVELS = [256, 16, 8, 4, 2] as const;

/** First opacity setting, from smoothest to coarsest, whose PNG is within `maxBytes`. */
export async function fitPngLevels<T extends { size: number }>(
	encode: (levels: number) => Promise<T>,
	maxBytes: number | null,
): Promise<FitResult<T>> {
	let last: FitResult<T> | null = null;
	for (const levels of PNG_ALPHA_LEVELS) {
		const file = await encode(levels);
		last = { file, setting: levels, fits: maxBytes === null || file.size <= maxBytes };
		if (last.fits) return last;
	}
	return last as FitResult<T>;
}

export function formatBytes(bytes: number): string {
	if (bytes < 1000) return `${bytes} bytes`;
	return `${(bytes / 1000).toFixed(1)} KB (${bytes.toLocaleString("en-US")} bytes)`;
}
