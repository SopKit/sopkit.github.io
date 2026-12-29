/**
 * @file src/lib/image/compare-pixels.ts
 * @description Counts and draws the pixels that differ between two pictures of
 * the same size. Pure; tested in tests/unit/image-compare.test.ts.
 */

export interface PixelComparison {
	total: number;
	/** Pixels where a channel differs by more than the tolerance. */
	different: number;
	/** Largest difference in any channel, 0 to 255, tolerance ignored. */
	largest: number;
	/** Smallest box around the differing pixels, or null when there are none. */
	box: { x: number; y: number; width: number; height: number } | null;
}

/**
 * Differences go into `target` as |a − b| per colour channel times `boost`,
 * opaque, so equal pixels are black. Pixels within the tolerance are black too.
 */
export function comparePixels(
	a: Uint8ClampedArray,
	b: Uint8ClampedArray,
	width: number,
	tolerance = 0,
	target?: Uint8ClampedArray,
	boost = 1,
): PixelComparison {
	if (a.length !== b.length) throw new Error("Both pictures must have the same size.");
	let different = 0;
	let largest = 0;
	let left = width;
	let right = -1;
	let top = -1;
	let bottom = -1;
	for (let i = 0; i < a.length; i += 4) {
		const red = Math.abs(a[i] - b[i]);
		const green = Math.abs(a[i + 1] - b[i + 1]);
		const blue = Math.abs(a[i + 2] - b[i + 2]);
		const alpha = Math.abs(a[i + 3] - b[i + 3]);
		const most = Math.max(red, green, blue, alpha);
		if (most > largest) largest = most;
		const counts = most > tolerance;
		if (counts) {
			different++;
			const pixel = i / 4;
			const x = pixel % width;
			const y = (pixel - x) / width;
			if (x < left) left = x;
			if (x > right) right = x;
			if (top < 0) top = y;
			bottom = y;
		}
		if (target) {
			// A change in transparency alone has no colour, so it is drawn as grey.
			const base = counts && red + green + blue === 0 ? alpha : 0;
			target[i] = counts ? (red + base) * boost : 0;
			target[i + 1] = counts ? (green + base) * boost : 0;
			target[i + 2] = counts ? (blue + base) * boost : 0;
			target[i + 3] = 255;
		}
	}
	return {
		total: a.length / 4,
		different,
		largest,
		box: different ? { x: left, y: top, width: right - left + 1, height: bottom - top + 1 } : null,
	};
}

/** Never rounds a real difference down to 0 % or an incomplete one up to 100 %. */
export function shareLabel(part: number, total: number): string {
	if (!total || !part) return "0%";
	if (part === total) return "100%";
	const percent = (part / total) * 100;
	if (percent < 0.01) return "under 0.01%";
	if (percent > 99.99) return "over 99.99%";
	return `${percent.toFixed(2)}%`;
}
