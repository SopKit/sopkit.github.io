/**
 * @file src/lib/image/edge-trim.ts
 * @description Finds the empty border of a picture: transparent edges, or edges
 * of one solid color such as the white margin of a scan. Pure; tested in
 * tests/unit/image-auto-trim.test.ts.
 */

export interface Pixels {
	width: number;
	height: number;
	data: Uint8ClampedArray | Uint8Array;
}

export type TrimMode = "auto" | "transparent" | "color";

export interface TrimBox {
	left: number;
	top: number;
	width: number;
	height: number;
	/** What was actually trimmed; "auto" resolves to one of the two. */
	mode: "transparent" | "color";
}

/** The corner color that the most corners share, so one dirty corner does not decide. */
function cornerColor({ width, height, data }: Pixels, tolerance: number): number[] {
	const corners = [0, width - 1, (height - 1) * width, height * width - 1].map((i) => Array.from(data.slice(i * 4, i * 4 + 4)));
	const near = (a: number[], b: number[]) => a.every((value, i) => Math.abs(value - b[i]) <= tolerance);
	let best = corners[0];
	let votes = 0;
	for (const corner of corners) {
		const count = corners.filter((other) => near(corner, other)).length;
		if (count > votes) {
			votes = count;
			best = corner;
		}
	}
	return best;
}

const hasTransparentCorner = ({ width, height, data }: Pixels, tolerance: number): boolean =>
	[0, width - 1, (height - 1) * width, height * width - 1].some((i) => data[i * 4 + 3] <= tolerance);

/** Null when every pixel counts as empty. `tolerance` runs from 0 (exact) to 254. */
export function findContent(pixels: Pixels, requested: TrimMode, tolerance: number): TrimBox | null {
	const { width, height, data } = pixels;
	const mode = requested === "auto" ? (hasTransparentCorner(pixels, tolerance) ? "transparent" : "color") : requested;
	const [r, g, b, a] = mode === "color" ? cornerColor(pixels, tolerance) : [0, 0, 0, 0];
	let left = width;
	let right = -1;
	let top = height;
	let bottom = -1;
	for (let y = 0, i = 0; y < height; y++) {
		for (let x = 0; x < width; x++, i += 4) {
			const empty =
				mode === "transparent"
					? data[i + 3] <= tolerance
					: Math.abs(data[i] - r) <= tolerance &&
						Math.abs(data[i + 1] - g) <= tolerance &&
						Math.abs(data[i + 2] - b) <= tolerance &&
						Math.abs(data[i + 3] - a) <= tolerance;
			if (empty) continue;
			if (x < left) left = x;
			if (x > right) right = x;
			if (y < top) top = y;
			bottom = y;
		}
	}
	return right < 0 ? null : { left, top, width: right - left + 1, height: bottom - top + 1, mode };
}

/** Grows the box by `margin`, staying inside the picture. */
export function withMargin(box: TrimBox, margin: number, width: number, height: number): TrimBox {
	const left = Math.max(0, box.left - margin);
	const top = Math.max(0, box.top - margin);
	return {
		...box,
		left,
		top,
		width: Math.min(width, box.left + box.width + margin) - left,
		height: Math.min(height, box.top + box.height + margin) - top,
	};
}
