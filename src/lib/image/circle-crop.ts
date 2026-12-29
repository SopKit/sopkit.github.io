/**
 * @file src/lib/image/circle-crop.ts
 * @description Geometry of the circle crop. The view is stored in photo pixels
 * (centre and side of the square around the circle), so the preview and the
 * saved file are drawn from the same numbers. Tested in
 * tests/unit/circular-image-crop.test.ts.
 */

export interface PhotoSize {
	width: number;
	height: number;
}

export interface CircleView {
	/** 1 = the largest circle that fits in the photo; below 1 leaves empty space around it. */
	zoom: number;
	/** Circle centre in photo pixels. */
	x: number;
	y: number;
}

export const MIN_ZOOM = 0.5;
export const MAX_ZOOM = 8;
export const MAX_OUTPUT = 4096;

/** Side, in photo pixels, of the square the circle sits in. */
export const viewSide = (photo: PhotoSize, zoom: number): number => Math.min(photo.width, photo.height) / zoom;

const clampAxis = (centre: number, length: number, side: number): number =>
	// A circle wider than the photo keeps the photo centred; otherwise it may not leave the photo.
	side >= length ? length / 2 : Math.min(length - side / 2, Math.max(side / 2, centre));

export function clampView(photo: PhotoSize, view: CircleView): CircleView {
	const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, view.zoom));
	const side = viewSide(photo, zoom);
	return { zoom, x: clampAxis(view.x, photo.width, side), y: clampAxis(view.y, photo.height, side) };
}

export const centredView = (photo: PhotoSize): CircleView => ({ zoom: 1, x: photo.width / 2, y: photo.height / 2 });

/** Moves the photo by a drag of (dx, dy) on a preview `shown` pixels wide. */
export function dragView(photo: PhotoSize, view: CircleView, dx: number, dy: number, shown: number): CircleView {
	const perPixel = viewSide(photo, view.zoom) / shown;
	return clampView(photo, { ...view, x: view.x - dx * perPixel, y: view.y - dy * perPixel });
}

/** Where the whole photo lands on an `output` pixel square canvas. */
export function placePhoto(photo: PhotoSize, view: CircleView, output: number) {
	const side = viewSide(photo, view.zoom);
	const scale = output / side;
	return {
		x: (side / 2 - view.x) * scale,
		y: (side / 2 - view.y) * scale,
		width: photo.width * scale,
		height: photo.height * scale,
		scale,
	};
}

/** Output size that keeps every photo pixel: no enlarging, no shrinking. */
export const nativeOutput = (photo: PhotoSize, zoom: number): number =>
	Math.max(1, Math.min(MAX_OUTPUT, Math.round(viewSide(photo, zoom))));
