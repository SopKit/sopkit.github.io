/**
 * @file src/lib/image/hide-area.ts
 * @description Covers part of a picture by replacing its pixels: a solid
 * colour, squares, or a blur made from those squares. Tested in
 * tests/unit/image-redact.test.ts.
 */

import { blur } from "./photo-adjust";

export type HideMethod = "solid" | "pixelate" | "blur";

export function fillSolid(data: Uint8ClampedArray, [r, g, b]: readonly [number, number, number]): void {
	for (let i = 0; i < data.length; i += 4) {
		data[i] = r;
		data[i + 1] = g;
		data[i + 2] = b;
		data[i + 3] = 255;
	}
}

/**
 * Replaces each `block` × `block` square by the average of all pixels in it.
 * Squares start at the top left of the area, so the last ones may be cut off.
 */
export function mosaic(data: Uint8ClampedArray, width: number, height: number, block: number): void {
	const side = Math.max(2, Math.round(block));
	for (let top = 0; top < height; top += side) {
		const bottom = Math.min(height, top + side);
		for (let left = 0; left < width; left += side) {
			const right = Math.min(width, left + side);
			let r = 0;
			let g = 0;
			let b = 0;
			let a = 0;
			for (let y = top; y < bottom; y++) {
				for (let x = left; x < right; x++) {
					const i = (y * width + x) * 4;
					const alpha = data[i + 3];
					r += data[i] * alpha;
					g += data[i + 1] * alpha;
					b += data[i + 2] * alpha;
					a += alpha;
				}
			}
			const count = (bottom - top) * (right - left);
			const color = a === 0 ? [0, 0, 0, 0] : [r / a, g / a, b / a, a / count];
			for (let y = top; y < bottom; y++) {
				for (let x = left; x < right; x++) data.set(color, (y * width + x) * 4);
			}
		}
	}
}

/**
 * Hides one area, given the pixels of that area only. Blur first averages the
 * squares and then smooths them, so the result holds no more detail than the
 * squares did. A plain blur would keep more.
 */
export function hidePixels(
	data: Uint8ClampedArray,
	width: number,
	height: number,
	method: HideMethod,
	block: number,
	color: readonly [number, number, number],
): void {
	if (method === "solid") {
		fillSolid(data, color);
		return;
	}
	mosaic(data, width, height, block);
	if (method === "blur") blur(data, width, height, Math.max(2, Math.round(block)) * 0.6);
}

/** Square size to start with: about 24 squares across the shorter side of the picture. */
export const startingBlock = (width: number, height: number): number =>
	Math.min(200, Math.max(4, Math.round(Math.min(width, height) / 40)));
