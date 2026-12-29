/**
 * @file src/lib/image/viewer-math.ts
 * @description Zoom and pan arithmetic for the image viewer and the comparison
 * tool. Positions are offsets of the picture centre from the frame centre, in
 * CSS pixels. Pure; tested in tests/unit/image-viewer.test.ts.
 */

export interface Size {
	width: number;
	height: number;
}
export interface ViewState {
	/** Screen pixels per image pixel. 1 is 100 %. */
	scale: number;
	x: number;
	y: number;
}

export const MIN_SCALE = 0.02;
export const MAX_SCALE = 32;

/** Scale at which the whole picture fits. Small pictures stay at their real size. */
export const fitScale = (image: Size, frame: Size): number =>
	Math.min(1, frame.width / image.width, frame.height / image.height);

export const turnedSize = (image: Size, turns: number): Size =>
	turns % 2 === 0 ? image : { width: image.height, height: image.width };

/** Keeps the picture reachable: it may be dragged until its edge meets the frame edge, and is centred when it fits. */
export function clampView(view: ViewState, image: Size, frame: Size): ViewState {
	const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, view.scale));
	const limitX = Math.max(0, (image.width * scale - frame.width) / 2);
	const limitY = Math.max(0, (image.height * scale - frame.height) / 2);
	return {
		scale,
		x: Math.min(limitX, Math.max(-limitX, view.x)) || 0,
		y: Math.min(limitY, Math.max(-limitY, view.y)) || 0,
	};
}

/** Zooms so that the image point under `at` (measured from the frame centre) stays where it is. */
export function zoomAt(view: ViewState, scale: number, at: { x: number; y: number }, image: Size, frame: Size): ViewState {
	const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
	const ratio = next / view.scale;
	return clampView({ scale: next, x: at.x - (at.x - view.x) * ratio, y: at.y - (at.y - view.y) * ratio }, image, frame);
}

export const zoomLabel = (scale: number): string => {
	const percent = scale * 100;
	return `${percent < 10 ? percent.toFixed(1) : Math.round(percent)}%`;
};
