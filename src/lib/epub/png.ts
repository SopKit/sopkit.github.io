/**
 * Lets PNG data go into a PDF as it is. PDF understands the same compression
 * and row filters as PNG, so an opaque, non-interlaced file needs no decoding,
 * which saves seconds of work and memory on large pictures.
 */
import type { PDFDocument, PDFRef } from "pdf-lib";

export interface PlainPng {
	width: number;
	height: number;
	bits: number;
	/** Channels per pixel: 1 for grey or palette, 3 for RGB. */
	channels: 1 | 3;
	palette: Uint8Array | null;
	data: Uint8Array;
}

/** Reads a PNG that needs no conversion; null when it has transparency, interlacing or 16-bit samples. */
export function readPlainPng(bytes: Uint8Array): PlainPng | null {
	if (bytes.length < 57 || bytes[0] !== 0x89 || bytes[1] !== 0x50 || bytes[2] !== 0x4e || bytes[3] !== 0x47) return null;
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	const width = view.getUint32(16);
	const height = view.getUint32(20);
	const bits = bytes[24];
	const type = bytes[25];
	if (!width || !height || bits > 8 || bytes[28] !== 0 || ![0, 2, 3].includes(type)) return null;

	const parts: Uint8Array[] = [];
	let palette: Uint8Array | null = null;
	let size = 0;
	for (let at = 8; at + 12 <= bytes.length; ) {
		const length = view.getUint32(at);
		const name = String.fromCharCode(...bytes.subarray(at + 4, at + 8));
		if (at + 12 + length > bytes.length) return null;
		const body = bytes.subarray(at + 8, at + 8 + length);
		if (name === "tRNS") return null;
		if (name === "PLTE") palette = body;
		if (name === "IDAT") {
			parts.push(body);
			size += length;
		}
		if (name === "IEND") break;
		at += 12 + length;
	}
	if (size === 0 || (type === 3 && !palette)) return null;
	const data = new Uint8Array(size);
	let at = 0;
	for (const part of parts) {
		data.set(part, at);
		at += part.length;
	}
	return { width, height, bits, channels: type === 2 ? 3 : 1, palette: type === 3 ? palette : null, data };
}

export function embedPlainPng(pdf: PDFDocument, lib: typeof import("pdf-lib"), png: PlainPng): PDFRef {
	const { context } = pdf;
	const palette = png.palette && lib.PDFHexString.of(Array.from(png.palette, (b) => b.toString(16).padStart(2, "0")).join(""));
	const colorSpace = palette
		? context.obj(["Indexed", "DeviceRGB", Math.floor(png.palette.length / 3) - 1, palette])
		: png.channels === 3 ? "DeviceRGB" : "DeviceGray";
	return context.register(
		context.stream(png.data, {
			Type: "XObject",
			Subtype: "Image",
			Width: png.width,
			Height: png.height,
			ColorSpace: colorSpace,
			BitsPerComponent: png.bits,
			Filter: "FlateDecode",
			DecodeParms: { Predictor: 15, Colors: png.channels, BitsPerComponent: png.bits, Columns: png.width },
		}),
	);
}
