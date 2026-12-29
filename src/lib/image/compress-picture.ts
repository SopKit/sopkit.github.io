/**
 * @file src/lib/image/compress-picture.ts
 * @description The image compressor: makes one picture smaller by quality, or
 * brings it under a KB limit, and says what it had to give up. Client-only.
 */

import { byteRange, encodeIntoRange, type Encoder, shrinkIntoRange } from "@/lib/exam/file-size";
import { drawSmooth, hasTransparency } from "@/lib/exam/exam-canvas";

import { baseName, decodePhoto, looksLikeImage, makeSurface } from "./print-render";
import type { PngShrinker } from "./png-shrink";
import { drawableSize, releaseDrawable } from "./resize-canvas";
import type { Size } from "./resize-math";

export type Format = "jpeg" | "png" | "webp";
export type FormatChoice = "same" | Format;

export interface CompressSettings {
	format: FormatChoice;
	mode: "quality" | "limit";
	/** 1 to 100, for JPEG and WebP. */
	quality: number;
	/** Most colors a PNG may keep in quality mode. 0 keeps every color. */
	colors: number;
	limitKb: number;
	/** In limit mode: give up pixels when quality alone would ruin the picture. */
	mayShrink: boolean;
}

export interface CompressedPicture extends Size {
	blob: Blob;
	name: string;
	format: Format;
	from: Size;
	/** The file is the original, byte for byte. */
	untouched: boolean;
	/** Still above the limit. */
	over: boolean;
	/** What the visitor should know, one sentence each. */
	notes: string[];
}

const EXTENSION: Record<Format, string> = { jpeg: "jpg", png: "png", webp: "webp" };

/** Format of a file, or null for one that a browser cannot write (HEIC, AVIF, GIF, BMP, SVG). */
export function writableFormat(type: string, name: string): Format | null {
	const hint = `${type} ${name}`.toLowerCase();
	if (/image\/jpe?g|\.(jpe?g|jfif)$/.test(hint)) return "jpeg";
	if (/image\/png|\.png$/.test(hint)) return "png";
	if (/image\/webp|\.webp$/.test(hint)) return "webp";
	return null;
}

/** "Same format" for a file no browser can write becomes JPG, or PNG when parts of it are see-through. */
export function outputFormat(choice: FormatChoice, original: Format | null, seeThrough: boolean): Format {
	if (choice !== "same") return choice;
	return original ?? (seeThrough ? "png" : "jpeg");
}

/** Scale to try next for a PNG that is `size` bytes and has to be `limit`. PNG size roughly follows the pixel count. */
export const nextScale = (scale: number, size: number, limit: number): number => scale * Math.min(0.9, Math.sqrt(limit / size) * 0.97);

function redraw(source: HTMLCanvasElement, scale: number, white: boolean): HTMLCanvasElement {
	const size = { width: Math.max(1, Math.round(source.width * scale)), height: Math.max(1, Math.round(source.height * scale)) };
	if (scale === 1 && !white) return source;
	const { canvas, ctx } = makeSurface(size);
	if (white) {
		ctx.fillStyle = "#ffffff";
		ctx.fillRect(0, 0, size.width, size.height);
	}
	drawSmooth(ctx, source, { x: 0, y: 0, width: source.width, height: source.height }, { x: 0, y: 0, ...size });
	return canvas;
}

function encoderFor(canvas: HTMLCanvasElement, format: "jpeg" | "webp"): Encoder {
	return async (quality) => {
		const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, `image/${format}`, quality / 100));
		if (!blob) throw new Error("This browser could not save a picture of that size. Use the image resizer first.");
		// Safari answers a request for WebP with a PNG.
		if (blob.type !== `image/${format}`) throw new Error("This browser cannot write WebP files. Choose JPG or PNG.");
		return new Uint8Array(await blob.arrayBuffer());
	};
}

function pixelsOf(canvas: HTMLCanvasElement): ImageData {
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("This browser could not read the picture back.");
	return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

interface Made extends Size {
	bytes: Uint8Array;
	over: boolean;
	notes: string[];
}

async function lossy(canvas: HTMLCanvasElement, format: "jpeg" | "webp", settings: CompressSettings): Promise<Made> {
	const at = (scale: number): Encoder => encoderFor(redraw(canvas, scale, format === "jpeg"), format);
	if (settings.mode === "quality") {
		return { bytes: await at(1)(settings.quality), width: canvas.width, height: canvas.height, over: false, notes: [] };
	}
	const range = byteRange(0, settings.limitKb);
	const made = settings.mayShrink
		? await shrinkIntoRange(at, range, { smallest: Math.min(1, 40 / Math.max(canvas.width, canvas.height)) })
		: { ...(await encodeIntoRange(at(1), range, 92)), scale: 1 };
	const over = made.status === "over";
	const notes = [];
	if (!over) notes.push(`Quality ${made.quality} of 100.`);
	if (!over && made.quality < 40) notes.push("That is low, so blocks and smears will show. Allow fewer pixels, or raise the limit.");
	return {
		bytes: made.bytes,
		width: Math.max(1, Math.round(canvas.width * made.scale)),
		height: Math.max(1, Math.round(canvas.height * made.scale)),
		over,
		notes,
	};
}

const colorNote = (colors: number, hardEdges: boolean) =>
	`Reduced to ${colors} colors. ${hardEdges ? "Soft see-through edges are now hard." : "Look at skies and shadows for grain."}`;

async function png(canvas: HTMLCanvasElement, original: Uint8Array | null, settings: CompressSettings, shrinker: PngShrinker): Promise<Made> {
	const whole = { width: canvas.width, height: canvas.height };
	// An existing PNG is packed as it is, which also keeps what a canvas would round, such as faint transparent colors.
	const pack = async (colors: number) =>
		colors === 0 && original ? shrinker.repack(original, 2) : shrinker.encode(pixelsOf(canvas), { level: 2, colors, dither: colors > 32 });
	if (settings.mode === "quality") {
		const { bytes, exact, hardEdges } = await pack(settings.colors);
		return { bytes, ...whole, over: false, notes: [exact ? "No pixel was changed." : colorNote(settings.colors, hardEdges)] };
	}
	const { maxBytes } = byteRange(0, settings.limitKb);
	const packed = await pack(0);
	if (packed.bytes.length <= maxBytes) return { bytes: packed.bytes, ...whole, over: false, notes: ["No pixel was changed."] };
	// Even 16 colors rarely save more than nine tenths, so a file far above the limit goes straight to fewer pixels.
	const hopeless = settings.mayShrink && packed.bytes.length > maxBytes * 10;
	let last = packed.bytes;
	for (const colors of hopeless ? [] : [256, 64, 16]) {
		const { bytes, exact, hardEdges } = await pack(colors);
		last = bytes;
		if (bytes.length <= maxBytes) return { bytes, ...whole, over: false, notes: [exact ? "No pixel was changed." : colorNote(colors, hardEdges)] };
	}
	if (hopeless) last = last.subarray(0, Math.round(last.length * 0.3));
	let scale = 1;
	while (settings.mayShrink && Math.max(whole.width, whole.height) * scale > 16) {
		scale = nextScale(scale, last.length, maxBytes);
		const small = redraw(canvas, scale, false);
		const { width, height } = small;
		const { bytes, exact } = await shrinker.encode(pixelsOf(small), { level: 2, colors: 64, dither: true });
		last = bytes;
		if (bytes.length <= maxBytes) return { bytes, width, height, over: false, notes: exact ? [] : [colorNote(64, false)] };
	}
	return { bytes: last, ...whole, over: true, notes: [] };
}

/** Compresses one file. `getShrinker` is only called when a PNG has to be written. */
export async function compressPicture(file: File, settings: CompressSettings, getShrinker: () => PngShrinker): Promise<CompressedPicture> {
	if (!looksLikeImage(file)) throw new Error("This is not a picture. Choose a JPG, PNG, WebP or HEIC file.");
	if (file.size === 0) throw new Error("This file is empty (0 bytes). Copy it to this device again.");
	const drawable = await decodePhoto(file);
	const from = drawableSize(drawable);
	const { canvas, ctx } = makeSurface(from);
	try {
		ctx.drawImage(drawable, 0, 0);
		releaseDrawable(drawable);
		const original = writableFormat(file.type, file.name);
		const seeThrough = original !== "jpeg" && hasTransparency(canvas);
		const format = outputFormat(settings.format, original, seeThrough);
		const sameFormat = format === original;
		const limit = settings.mode === "limit" ? byteRange(0, settings.limitKb).maxBytes : 0;
		const asItWas = (note: string): CompressedPicture => ({
			blob: file,
			name: file.name,
			format,
			...from,
			from,
			untouched: true,
			over: false,
			notes: [note],
		});
		if (settings.mode === "limit" && sameFormat && file.size <= limit) return asItWas("Already under your limit, so this is your file, unchanged.");

		const made =
			format === "png"
				? await png(canvas, original === "png" ? new Uint8Array(await file.arrayBuffer()) : null, settings, getShrinker())
				: await lossy(canvas, format, settings);
		if (settings.mode === "quality" && sameFormat && made.bytes.length >= file.size) {
			return asItWas(
				original === "png"
					? "Nothing was left to save at this setting, so this is your file, unchanged."
					: "Your file is already compressed harder than this setting, so it was left as it is. Lower the quality to go further.",
			);
		}
		const notes = [...made.notes];
		if (made.width !== from.width) notes.unshift(`Made smaller from ${from.width} × ${from.height} pixels, because ${settings.limitKb} KB is too little for the full size.`);
		if (!sameFormat && made.bytes.length > file.size) notes.push("This is larger than the file you chose. Another format, or your original, is the better pick.");
		if (seeThrough && format === "jpeg") notes.push("See-through parts are now white, because JPG has no transparency.");
		return {
			blob: new Blob([made.bytes as BlobPart], { type: `image/${format}` }),
			name: `${baseName(file.name)}-compressed.${EXTENSION[format]}`,
			format,
			width: made.width,
			height: made.height,
			from,
			untouched: false,
			over: made.over,
			notes,
		};
	} finally {
		canvas.width = canvas.height = 0;
	}
}
