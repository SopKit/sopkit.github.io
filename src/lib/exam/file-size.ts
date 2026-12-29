/**
 * @file src/lib/exam/file-size.ts
 * @description Finds a JPEG that lands inside a KB range. No DOM access: the
 * caller passes an `encode` function, so the search is unit tested with fakes.
 */

import { padJpegToMinimumSize } from "../image/jpeg-pad";

export interface ByteRange {
	minBytes: number;
	maxBytes: number;
}

/**
 * Portals disagree on whether a KB is 1,000 or 1,024 bytes. The maximum is read
 * as 1,000 and the minimum as 1,024, so a file inside this range passes either
 * way. A range too narrow for that (20 to 20) falls back to 1,024 for both.
 */
export function byteRange(minKb: number, maxKb: number): ByteRange {
	const minBytes = Math.ceil(minKb * 1024);
	const strict = Math.floor(maxKb * 1000);
	return { minBytes, maxBytes: strict > minBytes ? strict : Math.floor(maxKb * 1024) };
}

/** Problem with the numbers a visitor typed, or null when they can be used. */
export function rangeProblem(minKb: number, maxKb: number): string | null {
	if (!Number.isFinite(maxKb) || maxKb < 1) return "Enter a maximum of at least 1 KB.";
	if (!Number.isFinite(minKb) || minKb < 0) return "Enter a minimum of 0 KB or more.";
	if (minKb > maxKb) return `The minimum (${minKb} KB) is above the maximum (${maxKb} KB). Swap them or correct one.`;
	if (maxKb > 20_000) return "This page works with limits up to 20,000 KB.";
	return null;
}

export const LARGEST_SIDE = 6000;

export function pixelProblem(width: number, height: number): string | null {
	if (!Number.isInteger(width) || !Number.isInteger(height) || width < 10 || height < 10) {
		return "Enter a width and height of at least 10 pixels.";
	}
	if (width > LARGEST_SIDE || height > LARGEST_SIDE) return `Enter a width and height of ${LARGEST_SIDE.toLocaleString("en-US")} pixels or less.`;
	return null;
}

export type Encoder = (quality: number) => Promise<Uint8Array>;

export interface RangeResult {
	/** "over" means the picture is above the maximum even at the lowest quality. */
	status: "fits" | "filled" | "over";
	bytes: Uint8Array;
	/** JPEG quality from 1 to 100. */
	quality: number;
	/** Bytes of filler added to reach the minimum. */
	filler: number;
}

/**
 * The best quality whose file is no larger than the maximum. If even quality
 * 100 is under the minimum, comment bytes are added: every image reader skips
 * them, so the picture itself does not change.
 */
export async function encodeIntoRange(encode: Encoder, range: ByteRange, best = 100): Promise<RangeResult> {
	let quality = best;
	let bytes = await encode(best);
	if (bytes.length > range.maxBytes) {
		const lowest = await encode(1);
		if (lowest.length > range.maxBytes) return { status: "over", bytes: lowest, quality: 1, filler: 0 };
		quality = 1;
		bytes = lowest;
		let low = 1;
		let high = best - 1;
		while (low < high) {
			const middle = Math.ceil((low + high) / 2);
			const attempt = await encode(middle);
			if (attempt.length <= range.maxBytes) {
				low = middle;
				quality = middle;
				bytes = attempt;
			} else {
				high = middle - 1;
			}
		}
	}
	if (bytes.length >= range.minBytes) return { status: "fits", bytes, quality, filler: 0 };
	const padded = padJpegToMinimumSize(bytes, range.minBytes);
	return { status: "filled", bytes: padded, quality, filler: padded.length - bytes.length };
}

export interface ScaleResult extends RangeResult {
	/** Share of the original width and height that was kept, 0 to 1. */
	scale: number;
}

/**
 * Keeps the whole picture and gives up pixels only when quality alone would
 * wreck it: the largest scale whose file fits at `floorQuality`, then the best
 * quality at that scale. `encodeAt(scale)` returns an encoder for that size.
 */
export async function shrinkIntoRange(
	encodeAt: (scale: number) => Encoder,
	range: ByteRange,
	options: { largest?: number; smallest?: number; floorQuality?: number; best?: number } = {},
): Promise<ScaleResult> {
	const { largest = 1, smallest = 0.02, floorQuality = 72, best = 92 } = options;
	const fitsAt = async (scale: number) => (await encodeAt(scale)(floorQuality)).length <= range.maxBytes;
	let scale = largest;
	if (!(await fitsAt(largest))) {
		let low = Math.min(smallest, largest);
		let high = largest;
		if (!(await fitsAt(low))) return { ...(await encodeIntoRange(encodeAt(low), range, best)), scale: low };
		// Eight halvings on a log scale land within about 2% of the best size.
		for (let i = 0; i < 8; i++) {
			const middle = Math.sqrt(low * high);
			if (await fitsAt(middle)) low = middle;
			else high = middle;
		}
		scale = low;
	}
	return { ...(await encodeIntoRange(encodeAt(scale), range, best)), scale };
}

/** "18.4 KB", counted in 1,024-byte KB as phones, Windows and most portals do. */
export function formatKb(bytes: number): string {
	const kb = bytes / 1024;
	return kb >= 1024 ? `${(kb / 1024).toFixed(2)} MB` : `${kb >= 100 ? Math.round(kb) : kb.toFixed(1)} KB`;
}

export interface Version {
	/** Longest side in pixels. */
	side: number;
	quality: number;
	size: number;
}

/** Longest sides to try for one photo: its own size first, then common steps below it. */
export function versionSides(longest: number): number[] {
	const steps = [2000, 1600, 1200, 900, 600, 400, 250, 150].filter((side) => side < longest * 0.92);
	return longest <= 2000 ? [longest, ...steps] : steps;
}

/** Quality below which JPEG blocks show on a face at normal viewing size. */
export const CLEAN_QUALITY = 70;

/**
 * The versions worth showing: at most four, largest first, leaving out sizes
 * whose quality is hopeless when a better one exists. The suggestion is the
 * largest version that still looks clean.
 */
export function pickVersions<T extends Version>(all: T[]): { versions: T[]; suggested: T | null } {
	if (all.length === 0) return { versions: [], suggested: null };
	const decent = all.filter((version) => version.quality >= 30);
	const versions = (decent.length > 0 ? decent : all.slice(-1)).slice(0, 4);
	const clean = versions.find((version) => version.quality >= CLEAN_QUALITY);
	const suggested = clean ?? versions.reduce((best, version) => (version.quality > best.quality ? version : best));
	return { versions, suggested };
}
