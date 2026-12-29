/**
 * @file src/lib/image/print-render.ts
 * @description Browser side of the cm resizer, DPI converter and other print
 * tools: decode a photo, draw it at an exact pixel size and encode it with its
 * DPI written into the file. Client-only.
 */

import { setDensity } from "./density";
import { bestQualityUnder, type Box, coverCrop } from "./print-size";
import { type Drawable, drawableSize, loadDrawable } from "./resize-canvas";
import { computeDrawRect, intermediateDownscaleSize, type Rect } from "./resize-math";

const HEIC = /\.(heic|heif|heics|heifs)$/i;
const IMAGE_NAME = /\.(jpe?g|jfif|png|webp|gif|bmp|avif|svg|heic|heif|heics|heifs)$/i;

/** Phones and some file managers send photos with an empty MIME type, so the name counts too. */
export const looksLikeImage = (file: File): boolean =>
	file.type.startsWith("image/") || (file.type === "" && IMAGE_NAME.test(file.name));

export const baseName = (name: string): string => name.replace(/\.[^.]+$/, "").trim() || "image";

/** Decodes any image the browser can read, and HEIC through the bundled decoder. */
export async function decodePhoto(file: File): Promise<Drawable> {
	const url = URL.createObjectURL(file);
	try {
		return await loadDrawable(file, url);
	} catch {
		if (HEIC.test(file.name) || /^image\/hei[cf]/.test(file.type)) {
			const { tryDecodeHeic } = await import("@/lib/engines/heic.js");
			const bitmap = (await tryDecodeHeic(file)) as ImageBitmap | null;
			if (bitmap) return bitmap;
		}
		throw new Error(`Your browser could not open ${file.name}. Save it as JPG or PNG and try again.`);
	} finally {
		URL.revokeObjectURL(url);
	}
}

export function makeSurface(size: Box): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
	const canvas = document.createElement("canvas");
	canvas.width = size.width;
	canvas.height = size.height;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("This browser could not open a drawing surface of that size. Lower the DPI or the size.");
	ctx.imageSmoothingEnabled = true;
	ctx.imageSmoothingQuality = "high";
	return { canvas, ctx };
}

export type FitShape = "crop" | "pad" | "stretch";

/** Draws `source` at exactly `target` pixels. Large reductions go through a half-way step to stay smooth. */
export function drawToSize(
	source: Drawable,
	target: Box,
	options: { fit: FitShape; cropPosition: number; background: string | null },
): HTMLCanvasElement {
	const from = drawableSize(source);
	let src: Rect;
	let dest: Rect = { x: 0, y: 0, width: target.width, height: target.height };
	if (options.fit === "crop") {
		src = coverCrop(from, target, options.cropPosition);
	} else {
		const rects = computeDrawRect({
			sourceWidth: from.width,
			sourceHeight: from.height,
			outputWidth: target.width,
			outputHeight: target.height,
			fit: options.fit === "pad" ? "contain" : "stretch",
		});
		src = rects.source;
		dest = rects.dest;
	}
	const { canvas, ctx } = makeSurface(target);
	if (options.background) {
		ctx.fillStyle = options.background;
		ctx.fillRect(0, 0, target.width, target.height);
	}
	const stage = intermediateDownscaleSize(src, dest);
	if (stage) {
		const half = makeSurface(stage);
		half.ctx.drawImage(source, src.x, src.y, src.width, src.height, 0, 0, stage.width, stage.height);
		ctx.drawImage(half.canvas, 0, 0, stage.width, stage.height, dest.x, dest.y, dest.width, dest.height);
		half.canvas.width = 0; // frees the memory now, which iOS Safari needs
	} else {
		ctx.drawImage(source, src.x, src.y, src.width, src.height, dest.x, dest.y, dest.width, dest.height);
	}
	return canvas;
}

export type PrintFormat = "jpeg" | "png";

async function encode(canvas: HTMLCanvasElement, format: PrintFormat, dpi: number, quality: number) {
	const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, `image/${format}`, quality / 100));
	if (!blob) throw new Error("This browser could not save a picture of that size. Lower the DPI or the size.");
	const data = setDensity(new Uint8Array(await blob.arrayBuffer()), dpi);
	return { data, size: data.length };
}

/** Encodes with the DPI written in; for JPEG, at the best quality that stays within `maxBytes`. */
export function encodeForPrint(canvas: HTMLCanvasElement, format: PrintFormat, dpi: number, maxBytes: number | null) {
	return bestQualityUnder((quality) => encode(canvas, format, dpi, quality), format === "png" ? null : maxBytes);
}

export const toBlob = (bytes: Uint8Array, format: PrintFormat): Blob =>
	new Blob([bytes as BlobPart], { type: `image/${format}` });

/** Saves a blob and releases its URL once the browser has had time to read it. */
export function saveBlob(blob: Blob, name: string): void {
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = name;
	document.body.appendChild(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 15_000);
}
