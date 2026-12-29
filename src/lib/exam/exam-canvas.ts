/**
 * @file src/lib/exam/exam-canvas.ts
 * @description Browser side of the exam photo tools: open a photo, frame or fit
 * it into an exact pixel box, and hand out JPEG encoders for `file-size.ts`.
 * Client-only.
 */

import { setDensity } from "../image/density";
import { isJpeg } from "../image/jpeg-pad";
import { decodePhoto, looksLikeImage, makeSurface } from "../image/print-render";
import { drawableSize, releaseDrawable } from "../image/resize-canvas";
import { intermediateDownscaleSize } from "../image/resize-math";
import { jpegIsComplete } from "./check-file";
import { byteRange, encodeIntoRange, type Encoder, type RangeResult, type ScaleResult, shrinkIntoRange } from "./file-size";
import {
	type BackgroundVerdict,
	cropRect,
	fitInside,
	type Framing,
	growToShape,
	inkBounds,
	judgeBackground,
	type Rect,
	type Size,
	whitenPaper,
} from "./frame";

/** Longest side kept in memory. Every form asks for far less, and phones run out of memory above it. */
const WORKING_SIDE = 3600;

export interface OpenedPhoto {
	name: string;
	/** Size of the file on disk, in bytes. */
	bytes: number;
	/** Pixel size of the original, the right way up. */
	original: Size;
	/** True when the file really is a JPEG, whatever its name says. */
	jpeg: boolean;
	canvas: HTMLCanvasElement;
}

/** Decodes a photo (JPG, PNG, WebP, HEIC and more), turned the right way up. */
export async function openPhoto(file: File, longestSide = WORKING_SIDE): Promise<OpenedPhoto> {
	if (!looksLikeImage(file)) {
		throw new Error(`${file.name} is not a picture. Choose a JPG, PNG, WebP or HEIC file.`);
	}
	if (file.size === 0) throw new Error(`${file.name} is empty (0 bytes). Copy it to this device again.`);
	const drawable = await decodePhoto(file);
	try {
		const original = drawableSize(drawable);
		if (original.width < 1 || original.height < 1) throw new Error(`${file.name} has no pixel size. Save it as JPG first.`);
		const scale = Math.min(1, longestSide / Math.max(original.width, original.height));
		const size = scaled(original, scale);
		const { canvas, ctx } = makeSurface(size);
		drawSmooth(ctx, drawable, { x: 0, y: 0, ...original }, { x: 0, y: 0, ...size });
		const jpeg = isJpeg(new Uint8Array(await file.slice(0, 4).arrayBuffer()));
		if (jpeg && !jpegIsComplete(new Uint8Array(await file.arrayBuffer())) && bottomIsBlank(canvas)) {
			canvas.width = 0;
			throw new Error(`${file.name} is cut off: the lower part of the picture is missing. Copy or download the original again.`);
		}
		return { name: file.name, bytes: file.size, original, jpeg, canvas };
	} finally {
		releaseDrawable(drawable);
	}
}

/** Browsers fill the missing part of a cut-off JPEG with one flat color. */
function bottomIsBlank(canvas: HTMLCanvasElement): boolean {
	const rows = Math.max(1, Math.round(canvas.height / 100));
	const ctx = canvas.getContext("2d");
	if (!ctx) return false;
	const { data } = ctx.getImageData(0, canvas.height - rows, canvas.width, rows);
	for (let p = 4; p < data.length; p++) if (Math.abs(data[p] - data[p % 4]) > 2) return false;
	return true;
}

/** Frees the pixel memory now, which iOS Safari needs. */
export function closePhoto(photo: OpenedPhoto | null): void {
	if (photo) photo.canvas.width = photo.canvas.height = 0;
}

const scaled = (size: Size, scale: number): Size => ({
	width: Math.max(1, Math.round(size.width * scale)),
	height: Math.max(1, Math.round(size.height * scale)),
});

/** Draws with a half-way step for large reductions, so thin pen strokes and hair stay smooth. */
export function drawSmooth(ctx: CanvasRenderingContext2D, source: CanvasImageSource, from: Rect, to: Rect): void {
	const stage = intermediateDownscaleSize(from, to);
	if (!stage) {
		ctx.drawImage(source, from.x, from.y, from.width, from.height, to.x, to.y, to.width, to.height);
		return;
	}
	const half = makeSurface(stage);
	drawSmooth(half.ctx, source, from, { x: 0, y: 0, ...stage });
	ctx.drawImage(half.canvas, 0, 0, stage.width, stage.height, to.x, to.y, to.width, to.height);
	half.canvas.width = 0;
}

/** A copy turned 90 degrees clockwise. */
export function quarterTurn(source: HTMLCanvasElement): HTMLCanvasElement {
	const { canvas, ctx } = makeSurface({ width: source.height, height: source.width });
	ctx.translate(source.height, 0);
	ctx.rotate(Math.PI / 2);
	ctx.drawImage(source, 0, 0);
	return canvas;
}

const readPixels = (canvas: HTMLCanvasElement) => {
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("This browser could not read the picture back.");
	return ctx.getImageData(0, 0, canvas.width, canvas.height);
};

/** Finds the writing on a page, measured on a small copy so it is quick on a phone. */
export function findInk(source: HTMLCanvasElement): Rect | null {
	const scale = Math.min(1, 900 / Math.max(source.width, source.height));
	const size = scaled(source, scale);
	const { canvas, ctx } = makeSurface(size);
	ctx.fillStyle = "#ffffff";
	ctx.fillRect(0, 0, size.width, size.height);
	drawSmooth(ctx, source, { x: 0, y: 0, width: source.width, height: source.height }, { x: 0, y: 0, ...size });
	const pixels = readPixels(canvas);
	whitenPaper(pixels.data, size.width, size.height);
	const found = inkBounds(pixels.data, size.width, size.height);
	return found && { x: found.x / scale, y: found.y / scale, width: found.width / scale, height: found.height / scale };
}

export interface CropRender {
	mode: "crop";
	framing: Framing;
	/** Shows through where the photo is transparent. */
	background?: string;
}

export interface FitRender {
	mode: "fit";
	/** Part of the picture to keep; null keeps all of it. */
	keep: Rect | null;
	whiten: boolean;
	mono: boolean;
}

/** Draws the finished picture at exactly `box` pixels. */
export function renderUpload(source: HTMLCanvasElement, box: Size, how: CropRender | FitRender): HTMLCanvasElement {
	const { canvas, ctx } = makeSurface(box);
	ctx.fillStyle = how.mode === "crop" ? (how.background ?? "#ffffff") : "#ffffff";
	ctx.fillRect(0, 0, box.width, box.height);
	if (how.mode === "crop") {
		drawSmooth(ctx, source, cropRect(source, box, how.framing), { x: 0, y: 0, ...box });
		return canvas;
	}
	const all = { x: 0, y: 0, width: source.width, height: source.height };
	// Uncleaned paper next to pure white bars would look like a pasted cutting, so use the paper that is there.
	const from = how.keep && !how.whiten && !how.mono ? growToShape(how.keep, box, source) : (how.keep ?? all);
	const to = fitInside(from, box);
	if (!how.whiten && !how.mono) {
		drawSmooth(ctx, source, from, to);
		return canvas;
	}
	// Clean the paper at twice the final size, then reduce, so pen edges stay soft.
	const work = makeSurface(scaled(from, Math.min(1, (2 * to.width) / from.width)));
	const whole = { x: 0, y: 0, width: work.canvas.width, height: work.canvas.height };
	work.ctx.fillStyle = "#ffffff";
	work.ctx.fillRect(0, 0, whole.width, whole.height);
	drawSmooth(work.ctx, source, from, whole);
	const pixels = readPixels(work.canvas);
	if (how.whiten) whitenPaper(pixels.data, whole.width, whole.height);
	if (how.mono) {
		for (let p = 0; p < pixels.data.length; p += 4) {
			const luma = 0.299 * pixels.data[p] + 0.587 * pixels.data[p + 1] + 0.114 * pixels.data[p + 2];
			pixels.data[p] = pixels.data[p + 1] = pixels.data[p + 2] = luma < 150 ? 0 : 255;
		}
	}
	work.ctx.putImageData(pixels, 0, 0);
	drawSmooth(ctx, work.canvas, whole, to);
	work.canvas.width = 0;
	return canvas;
}

/** True when part of the picture is see-through, such as a cut-out saved as PNG. */
export function hasTransparency(source: HTMLCanvasElement): boolean {
	const size = scaled(source, Math.min(1, 200 / Math.max(source.width, source.height)));
	const { canvas, ctx } = makeSurface(size);
	ctx.drawImage(source, 0, 0, size.width, size.height);
	const { data } = readPixels(canvas);
	let clear = 0;
	for (let p = 3; p < data.length; p += 4) if (data[p] < 200) clear++;
	return clear > data.length / 4 / 200;
}

export function backgroundOf(canvas: HTMLCanvasElement): BackgroundVerdict {
	const { data, width, height } = readPixels(canvas);
	return judgeBackground(data, width, height);
}

/** JPEG encoder for a finished canvas; writes the DPI into the file when one is given. */
export function jpegEncoder(canvas: HTMLCanvasElement, dpi?: number): Encoder {
	return async (quality) => {
		const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality / 100));
		if (!blob) throw new Error("This browser could not save a picture of that size. Use fewer pixels.");
		const bytes = new Uint8Array(await blob.arrayBuffer());
		return dpi ? setDensity(bytes, dpi) : bytes;
	};
}

export const encodeCanvas = (canvas: HTMLCanvasElement, minKb: number, maxKb: number, dpi?: number): Promise<RangeResult> =>
	encodeIntoRange(jpegEncoder(canvas, dpi), byteRange(minKb, maxKb));

export interface ShrunkPhoto extends ScaleResult, Size {}

/**
 * Compresses a whole photo into a KB range without changing its shape. Pixels
 * are given up only when quality alone would leave visible blocks.
 */
export async function shrinkPhoto(
	photo: OpenedPhoto,
	minKb: number,
	maxKb: number,
	options: { longestSide?: number; keepSize?: boolean } = {},
): Promise<ShrunkPhoto> {
	const source = photo.canvas;
	const range = byteRange(minKb, maxKb);
	// Below about 0.1 bit per pixel no JPEG looks right, so larger sizes are not worth trying.
	const pixelCap = Math.sqrt((range.maxBytes * 80) / (source.width * source.height));
	const sideCap = options.longestSide ? options.longestSide / Math.max(source.width, source.height) : 1;
	const largest = Math.min(1, sideCap, options.keepSize ? 1 : pixelCap);
	const base = flattened(source, scaled(source, largest));
	const at = (scale: number): Encoder => {
		const size = scaled(source, scale);
		if (size.width === base.width && size.height === base.height) return jpegEncoder(base);
		return jpegEncoder(flattened(base, size));
	};
	const result = options.keepSize
		? { ...(await encodeIntoRange(at(largest), range, 92)), scale: largest }
		: await shrinkIntoRange(at, range, { largest, smallest: Math.min(largest, 40 / Math.max(source.width, source.height)) });
	return { ...result, ...scaled(source, result.scale) };
}

function flattened(source: HTMLCanvasElement, size: Size): HTMLCanvasElement {
	const { canvas, ctx } = makeSurface(size);
	ctx.fillStyle = "#ffffff";
	ctx.fillRect(0, 0, size.width, size.height);
	drawSmooth(ctx, source, { x: 0, y: 0, width: source.width, height: source.height }, { x: 0, y: 0, ...size });
	return canvas;
}

export const jpegBlob = (bytes: Uint8Array): Blob => new Blob([bytes as BlobPart], { type: "image/jpeg" });
