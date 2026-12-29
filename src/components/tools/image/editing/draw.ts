import { degreesOf, type Orientation, type Size, turnedSize } from "@/lib/image/crop-box";
import { type Adjustments, applyAdjustments, isNeutral, reachOf } from "@/lib/image/photo-adjust";
import { makeCanvas, type Photo } from "./photo-io";

export const orientedSize = (size: Size, orientation: Orientation): Size => turnedSize(size, degreesOf(orientation));

/** Draws the whole turned picture with its top left corner at 0, 0. */
export function drawOriented(ctx: CanvasRenderingContext2D, photo: Photo, orientation: Orientation, scale = 1): void {
	const size = orientedSize(photo, orientation);
	const degrees = degreesOf(orientation);
	const radians = (degrees * Math.PI) / 180;
	// Exact 0 and 1 for quarter turns, so every pixel lands on a pixel and nothing is blended.
	const isQuarter = degrees % 90 === 0;
	const cos = isQuarter ? Math.round(Math.cos(radians)) : Math.cos(radians);
	const sin = isQuarter ? Math.round(Math.sin(radians)) : Math.sin(radians);
	ctx.save();
	ctx.scale(scale, scale);
	ctx.translate(size.width / 2, size.height / 2);
	ctx.transform(cos, sin, -sin, cos, 0, 0);
	ctx.scale(orientation.flipX ? -1 : 1, orientation.flipY ? -1 : 1);
	ctx.drawImage(photo.image, -photo.width / 2, -photo.height / 2, photo.width, photo.height);
	ctx.restore();
}

const nextFrame = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/** Colour and sharpness for a small canvas, in one go. `fullSize` is the picture the canvas stands for. */
export function adjustPreview(canvas: HTMLCanvasElement, adjustments: Adjustments, fullSize: Size): void {
	if (isNeutral(adjustments)) return;
	const ctx = canvas.getContext("2d", { willReadFrequently: true });
	if (!ctx) return;
	const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
	const longSide = Math.max(canvas.width, canvas.height);
	const scale = longSide / Math.max(fullSize.width, fullSize.height);
	applyAdjustments(pixels.data, canvas.width, canvas.height, adjustments, scale, longSide);
	ctx.putImageData(pixels, 0, 0);
}

const STRIP = 512;

/** The same settings on the full picture, a strip of rows at a time, so the page keeps responding. */
export async function adjustFull(source: HTMLCanvasElement, adjustments: Adjustments): Promise<HTMLCanvasElement> {
	if (isNeutral(adjustments)) return source;
	const { width, height } = source;
	const from = source.getContext("2d", { willReadFrequently: true });
	const { canvas, ctx } = makeCanvas(source);
	if (!from) throw new Error("This browser could not read the picture back. Try a smaller one.");
	const longSide = Math.max(width, height);
	const reach = reachOf(adjustments, 1, longSide);
	for (let top = 0; top < height; top += STRIP) {
		const bottom = Math.min(height, top + STRIP);
		const first = Math.max(0, top - reach);
		const last = Math.min(height, bottom + reach);
		const pixels = from.getImageData(0, first, width, last - first);
		applyAdjustments(pixels.data, width, last - first, adjustments, 1, longSide);
		ctx.putImageData(pixels, 0, first, 0, top - first, width, bottom - top);
		await nextFrame();
	}
	return canvas;
}
