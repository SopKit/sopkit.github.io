/**
 * @file src/lib/image/perspective.ts
 * @description Output size for a perspective crop. Pure; tested in
 * tests/unit/image-perspective-crop.test.ts.
 */

export type Point = [number, number];
/** Corners from the top left, clockwise. */
export type Quad = [Point, Point, Point, Point];
export interface Size {
	width: number;
	height: number;
}

export const MAX_OUTPUT_SIDE = 4096;
export const MAX_OUTPUT_PIXELS = 16_000_000;

const distance = (a: Point, b: Point): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
type Vector = [number, number, number];
const cross = (a: Vector, b: Vector): Vector => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vector, b: Vector): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Width and height as they appear in the photo: the longer of each pair of opposite sides. */
export function apparentSize(quad: Quad): Size {
	return {
		width: Math.max(distance(quad[0], quad[1]), distance(quad[3], quad[2])),
		height: Math.max(distance(quad[0], quad[3]), distance(quad[1], quad[2])),
	};
}

/** True when the corners go clockwise around an area without crossing. */
export const isConvexQuad = (quad: Quad): boolean =>
	quad.every(([x, y], index) => {
		const [nx, ny] = quad[(index + 1) % 4];
		const [mx, my] = quad[(index + 2) % 4];
		return (nx - x) * (my - ny) - (ny - y) * (mx - nx) > 1e-6;
	});

/**
 * Real width divided by height of a flat rectangle seen by an ordinary camera.
 *
 * Zhang and He, "Whiteboard scanning and image enhancement" (2006): when the
 * lens points at the middle of the photo and pixels are square, four corners
 * give the focal length, and with it the shape. A photo that was cropped
 * off-centre breaks the first condition. When the shape is seen straight on
 * there is no perspective to measure, and the sides themselves are right.
 */
export function rectangleRatio(quad: Quad, photo: Size): number {
	const fallback = () => {
		const size = apparentSize(quad);
		return size.width / size.height;
	};
	const [u0, v0] = [photo.width / 2, photo.height / 2];
	// The paper's order: top left, top right, bottom left, bottom right, in units that keep the numbers near 1.
	const scale = Math.max(photo.width, photo.height);
	const [m1, m2, m4, m3] = quad.map(([x, y]) => [(x - u0) / scale, (y - v0) / scale, 1] as Vector);
	const k2 = dot(cross(m1, m4), m3) / dot(cross(m2, m4), m3);
	const k3 = dot(cross(m1, m4), m2) / dot(cross(m3, m4), m2);
	const n2: Vector = [k2 * m2[0] - m1[0], k2 * m2[1] - m1[1], k2 - 1];
	const n3: Vector = [k3 * m3[0] - m1[0], k3 * m3[1] - m1[1], k3 - 1];
	// One pair of sides still parallel in the photo: the focal length cannot be told.
	if (Math.abs(n2[2]) < 0.01 || Math.abs(n3[2]) < 0.01) return fallback();
	const focalSquared = -(n2[0] * n3[0] + n2[1] * n3[1]) / (n2[2] * n3[2]);
	// Outside 0.3 to 10 photo widths no usual lens fits, so the corners are off or the photo was cropped.
	if (!Number.isFinite(focalSquared) || focalSquared < 0.09 || focalSquared > 100) return fallback();
	const length = (n: Vector) => Math.sqrt((n[0] ** 2 + n[1] ** 2) / focalSquared + n[2] ** 2);
	const ratio = length(n2) / length(n3);
	return Number.isFinite(ratio) && ratio > 0.05 && ratio < 20 ? ratio : fallback();
}

/** Output size for a shape, at the detail the photo has, within what the tool can make. */
export function outputSize(quad: Quad, ratio: number): Size {
	const seen = apparentSize(quad);
	let width = Math.max(seen.width, seen.height * ratio);
	const limit = Math.min(1, MAX_OUTPUT_SIDE / width, (MAX_OUTPUT_SIDE * ratio) / width, Math.sqrt((MAX_OUTPUT_PIXELS * ratio) / width ** 2));
	width *= limit;
	return { width: Math.max(2, Math.floor(width)), height: Math.max(2, Math.floor(width / ratio)) };
}
