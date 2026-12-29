/**
 * @file src/lib/image/print-size.ts
 * @description Pure math for turning a paper size (cm, mm, inch) into pixels
 * and back, plus the search that finds the best JPEG quality under a size
 * limit. No DOM access; tested in tests/unit/resize-image-in-cm.test.ts.
 */

export type LengthUnit = "cm" | "mm" | "inch" | "px";

/** Units in one inch. One inch is exactly 2.54 cm. */
const PER_INCH: Record<Exclude<LengthUnit, "px">, number> = { inch: 1, cm: 2.54, mm: 25.4 };

export const UNIT_LABEL: Record<LengthUnit, string> = { cm: "cm", mm: "mm", inch: "in", px: "px" };

export const MAX_SIDE_PX = 16384;
export const MAX_TOTAL_PX = 100_000_000;

/** Exact (unrounded) pixel length of `value` at `dpi`. */
export function toPixelsExact(value: number, unit: LengthUnit, dpi: number): number {
	return unit === "px" ? value : (value / PER_INCH[unit]) * dpi;
}

/** Whole pixels for `value` at `dpi`, never below 1. */
export function toPixels(value: number, unit: LengthUnit, dpi: number): number {
	return Math.max(1, Math.round(toPixelsExact(value, unit, dpi)));
}

/** Length that `px` pixels cover on paper at `dpi`. */
export function fromPixels(px: number, unit: LengthUnit, dpi: number): number {
	return unit === "px" ? px : (px / dpi) * PER_INCH[unit];
}

export function convertLength(value: number, from: LengthUnit, to: LengthUnit, dpi: number): number {
	return from === to ? value : fromPixels(toPixelsExact(value, from, dpi), to, dpi);
}

/** Tidy decimals for an input box: 3.5 not 3.50, whole pixels. */
export function formatLength(value: number, unit: LengthUnit): string {
	const decimals = unit === "px" ? 0 : unit === "mm" ? 1 : 2;
	return String(Number(value.toFixed(decimals)));
}

/** Accepts "3.5" and "3,5"; NaN for anything else. */
export function parseLength(text: string): number {
	const cleaned = text.trim().replace(",", ".");
	return /^\d*\.?\d+$|^\d+\.$/.test(cleaned) ? Number(cleaned) : Number.NaN;
}

export interface Box {
	width: number;
	height: number;
}

/** Null when the pixel size can be drawn, otherwise what to do about it. */
export function sizeProblem(size: Box): string | null {
	if (size.width > MAX_SIDE_PX || size.height > MAX_SIDE_PX || size.width * size.height > MAX_TOTAL_PX) {
		return `That would be ${size.width.toLocaleString("en-US")} × ${size.height.toLocaleString("en-US")} pixels, more than a browser can draw. Lower the DPI or the size.`;
	}
	return null;
}

/**
 * The part of a photo that survives a crop to the target shape. `position`
 * runs from 0 (keep the top or left) to 1 (keep the bottom or right).
 */
export function coverCrop(source: Box, target: Box, position = 0.5) {
	const ratio = target.width / target.height;
	const wide = source.width / source.height > ratio;
	const width = wide ? source.height * ratio : source.width;
	const height = wide ? source.height : source.width / ratio;
	return {
		x: (source.width - width) * (wide ? position : 0),
		y: (source.height - height) * (wide ? 0 : position),
		width,
		height,
		/** Which edges are cut; null when the shapes already match to within a pixel. */
		cuts: source.width - width >= 1 ? ("sides" as const) : source.height - height >= 1 ? ("top-bottom" as const) : null,
	};
}

/** DPI the photo really delivers when `sourcePx` pixels are spread over the printed length. */
export function effectiveDpi(sourcePx: number, targetPx: number, dpi: number): number {
	return (sourcePx / targetPx) * dpi;
}

export interface EncodedAt<T> {
	data: T;
	size: number;
	quality: number;
	/** False when even the lowest quality is over the limit. */
	fits: boolean;
}

/**
 * Highest JPEG quality (1 to 100) whose output is at most `maxBytes`. Tries
 * `best` first, then bisects, so it encodes at most about 8 times.
 */
export async function bestQualityUnder<T>(
	encode: (quality: number) => Promise<{ data: T; size: number }>,
	maxBytes: number | null,
	best = 92,
): Promise<EncodedAt<T>> {
	const top = await encode(best);
	if (maxBytes === null || top.size <= maxBytes) return { ...top, quality: best, fits: true };
	const lowest = await encode(1);
	if (lowest.size > maxBytes) return { ...lowest, quality: 1, fits: false };
	let result: EncodedAt<T> = { ...lowest, quality: 1, fits: true };
	let low = 1;
	let high = best - 1;
	while (low < high) {
		const middle = Math.ceil((low + high) / 2);
		const attempt = await encode(middle);
		if (attempt.size <= maxBytes) {
			low = middle;
			result = { ...attempt, quality: middle, fits: true };
		} else {
			high = middle - 1;
		}
	}
	return result;
}

export interface SizePreset {
	id: string;
	label: string;
	width: number;
	height: number;
	unit: Exclude<LengthUnit, "px">;
}

export const SIZE_PRESETS: readonly SizePreset[] = [
	{ id: "35x45", label: "3.5 × 4.5 cm", width: 3.5, height: 4.5, unit: "cm" },
	{ id: "2x2in", label: "2 × 2 inch", width: 2, height: 2, unit: "inch" },
	{ id: "50x70", label: "5 × 7 cm", width: 5, height: 7, unit: "cm" },
	{ id: "33x48", label: "3.3 × 4.8 cm", width: 3.3, height: 4.8, unit: "cm" },
	{ id: "25x35", label: "2.5 × 3.5 cm", width: 2.5, height: 3.5, unit: "cm" },
	{ id: "10x15", label: "10 × 15 cm", width: 10, height: 15, unit: "cm" },
	{ id: "4x6in", label: "4 × 6 inch", width: 4, height: 6, unit: "inch" },
	{ id: "a4", label: "A4, 21 × 29.7 cm", width: 21, height: 29.7, unit: "cm" },
];

export const DPI_CHOICES = [72, 96, 150, 200, 300, 600] as const;
export const MIN_PRINT_DPI = 72;
export const MAX_PRINT_DPI = 1200;
