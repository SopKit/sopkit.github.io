/**
 * @file src/lib/image/ico.ts
 * @description Reads every picture inside a Windows .ico or .cur file and
 * returns each one as PNG bytes. Pictures stored as PNG are copied out
 * unchanged; the older bitmap kind (1, 4, 8, 16, 24 and 32 bits per pixel, with
 * the separate transparency mask) is decoded and written as a lossless PNG.
 * Tested in tests/unit/ico-to-png-converter.test.ts.
 */

import { zlibSync } from "fflate";

export interface IconPicture {
	width: number;
	height: number;
	/** Color depth of the stored picture. */
	bits: number;
	stored: "PNG" | "bitmap";
	png: Uint8Array;
}

export interface IconFile {
	kind: "icon" | "cursor" | "png";
	/** Largest first; for equal sizes, the deepest color first. */
	pictures: IconPicture[];
	/** Pictures in the list that could not be read. */
	skipped: number;
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const MAX_PICTURES = 256;

const isPng = (bytes: Uint8Array) => bytes.length > 33 && PNG_SIGNATURE.every((byte, i) => bytes[i] === byte);
const viewOf = (bytes: Uint8Array) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

/* ------------------------------ PNG writing ------------------------------ */

const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
	let c = n;
	for (let bit = 0; bit < 8; bit++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
	return c;
});

function chunk(type: string, data: Uint8Array): Uint8Array {
	const out = new Uint8Array(data.length + 12);
	const view = viewOf(out);
	view.setUint32(0, data.length);
	for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
	out.set(data, 8);
	let crc = 0xffffffff;
	for (let i = 4; i < data.length + 8; i++) crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ out[i]) & 0xff];
	view.setUint32(data.length + 8, (crc ^ 0xffffffff) >>> 0);
	return out;
}

/** Writes RGBA pixels as an 8-bit PNG. Unlike a canvas, it keeps half-transparent colors exact. */
export function encodePng(rgba: Uint8Array, width: number, height: number): Uint8Array {
	const header = new Uint8Array(13);
	const view = viewOf(header);
	view.setUint32(0, width);
	view.setUint32(4, height);
	header.set([8, 6, 0, 0, 0], 8);
	const rows = new Uint8Array(height * (width * 4 + 1));
	for (let y = 0; y < height; y++) rows.set(rgba.subarray(y * width * 4, (y + 1) * width * 4), y * (width * 4 + 1) + 1);
	const parts = [Uint8Array.from(PNG_SIGNATURE), chunk("IHDR", header), chunk("IDAT", zlibSync(rows)), chunk("IEND", new Uint8Array(0))];
	const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
	let offset = 0;
	for (const part of parts) {
		out.set(part, offset);
		offset += part.length;
	}
	return out;
}

/* ----------------------------- bitmap reading ----------------------------- */

interface Bitmap {
	width: number;
	height: number;
	bits: number;
	rgba: Uint8Array;
}

export function decodeIconBitmap(bytes: Uint8Array): Bitmap {
	const view = viewOf(bytes);
	const headerSize = view.getUint32(0, true);
	if (headerSize < 40) throw new Error("Unknown bitmap header.");
	const width = view.getInt32(4, true);
	const storedHeight = view.getInt32(8, true);
	// The stored height counts the color rows and the mask rows together.
	const height = Math.abs(storedHeight) >> 1;
	const bits = view.getUint16(14, true);
	const compression = view.getUint32(16, true);
	if (width < 1 || height < 1 || width > 1024 || height > 1024) throw new Error("Unusual bitmap size.");
	if (![1, 4, 8, 16, 24, 32].includes(bits) || (compression !== 0 && compression !== 3)) throw new Error("Unknown bitmap type.");

	let offset = headerSize;
	if (compression === 3 && headerSize === 40) offset += 12;
	let palette: Uint8Array | null = null;
	if (bits <= 8) {
		const colors = view.getUint32(32, true) || 1 << bits;
		palette = bytes.subarray(offset, offset + colors * 4);
		offset += colors * 4;
	}
	const rowBytes = Math.ceil((width * bits) / 32) * 4;
	const maskRowBytes = Math.ceil(width / 32) * 4;
	const maskOffset = offset + rowBytes * height;
	if (maskOffset > bytes.length) throw new Error("The bitmap is cut short.");
	const hasMask = maskOffset + maskRowBytes * height <= bytes.length;

	const rgba = new Uint8Array(width * height * 4);
	let anyAlpha = false;
	for (let y = 0; y < height; y++) {
		const from = offset + rowBytes * (storedHeight > 0 ? height - 1 - y : y);
		for (let x = 0; x < width; x++) {
			const to = (y * width + x) * 4;
			let alpha = 255;
			if (palette) {
				const byte = bytes[from + ((x * bits) >> 3)];
				const index = (byte >> (8 - bits - ((x * bits) & 7))) & ((1 << bits) - 1);
				rgba[to] = palette[index * 4 + 2] ?? 0;
				rgba[to + 1] = palette[index * 4 + 1] ?? 0;
				rgba[to + 2] = palette[index * 4] ?? 0;
			} else if (bits === 16) {
				const value = view.getUint16(from + x * 2, true);
				rgba[to] = Math.round((((value >> 10) & 31) * 255) / 31);
				rgba[to + 1] = Math.round((((value >> 5) & 31) * 255) / 31);
				rgba[to + 2] = Math.round(((value & 31) * 255) / 31);
			} else {
				const at = from + (x * bits) / 8;
				rgba[to] = bytes[at + 2];
				rgba[to + 1] = bytes[at + 1];
				rgba[to + 2] = bytes[at];
				if (bits === 32) {
					alpha = bytes[at + 3];
					if (alpha > 0) anyAlpha = true;
				}
			}
			rgba[to + 3] = alpha;
		}
	}
	// Old 32-bit icons leave the alpha byte at zero and rely on the mask, like every lower depth.
	if (!anyAlpha) {
		for (let y = 0; y < height; y++) {
			const from = maskOffset + maskRowBytes * (storedHeight > 0 ? height - 1 - y : y);
			for (let x = 0; x < width; x++) {
				const hidden = hasMask && (bytes[from + (x >> 3)] >> (7 - (x & 7))) & 1;
				rgba[(y * width + x) * 4 + 3] = hidden ? 0 : 255;
			}
		}
	}
	return { width, height, bits, rgba };
}

/* --------------------------------- files --------------------------------- */

function readPngPicture(bytes: Uint8Array): IconPicture {
	const view = viewOf(bytes);
	const channels: Record<number, number> = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };
	return {
		width: view.getUint32(16),
		height: view.getUint32(20),
		bits: bytes[24] * (channels[bytes[25]] ?? 1),
		stored: "PNG",
		png: bytes.slice(),
	};
}

export function readIconFile(bytes: Uint8Array): IconFile {
	// Many sites serve a plain PNG under the name favicon.ico.
	if (isPng(bytes)) return { kind: "png", pictures: [readPngPicture(bytes)], skipped: 0 };
	const view = viewOf(bytes);
	const type = bytes.length >= 6 && view.getUint16(0, true) === 0 ? view.getUint16(2, true) : 0;
	const count = type === 1 || type === 2 ? view.getUint16(4, true) : 0;
	if (count === 0 || count > MAX_PICTURES || bytes.length < 6 + count * 16) {
		throw new Error("This is not an ICO file. Some programs give the .ico name to another format.");
	}
	const pictures: IconPicture[] = [];
	let skipped = 0;
	for (let i = 0; i < count; i++) {
		const entry = 6 + i * 16;
		const size = view.getUint32(entry + 8, true);
		const offset = view.getUint32(entry + 12, true);
		try {
			if (offset + size > bytes.length) throw new Error("The file is cut short.");
			const data = bytes.subarray(offset, offset + size);
			if (isPng(data)) {
				pictures.push(readPngPicture(data));
			} else {
				const { width, height, bits, rgba } = decodeIconBitmap(data);
				pictures.push({ width, height, bits, stored: "bitmap", png: encodePng(rgba, width, height) });
			}
		} catch {
			skipped++;
		}
	}
	if (pictures.length === 0) throw new Error("The file has an icon header, but none of its pictures could be read. It may be damaged.");
	pictures.sort((a, b) => b.width * b.height - a.width * a.height || b.bits - a.bits);
	return { kind: type === 2 ? "cursor" : "icon", pictures, skipped };
}
