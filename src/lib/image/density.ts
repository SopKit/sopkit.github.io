/**
 * @file src/lib/image/density.ts
 * @description Reads and writes the print density (DPI) stored inside JPEG and
 * PNG files without touching the compressed picture data.
 *
 * Where a density can live:
 *   JPEG  JFIF APP0 (units + X/Y density), EXIF IFD0 (XResolution, YResolution,
 *         ResolutionUnit) and the Photoshop ResolutionInfo block in APP13.
 *   PNG   the pHYs chunk (whole pixels per metre) and, rarely, an eXIf chunk.
 *
 * When a file holds more than one of them, `setDensity` updates them all, so
 * two programs never read two different values.
 */

export type DensityFormat = "jpeg" | "png";

export interface DensityInfo {
	format: DensityFormat;
	/** Dots per inch, or null when the file does not state a density. */
	x: number | null;
	y: number | null;
	/** Which field the value came from. */
	source: "JFIF" | "EXIF" | "Photoshop" | "pHYs" | null;
}

const CM_PER_INCH = 2.54;
const METRES_PER_INCH = 0.0254;
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
export const MIN_DPI = 1;
/** JFIF stores the density in 16 bits. */
export const MAX_DPI = 65535;

export function detectDensityFormat(bytes: Uint8Array): DensityFormat | null {
	if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
	if (bytes.length > 8 && PNG_SIGNATURE.every((byte, i) => bytes[i] === byte)) return "png";
	return null;
}

const viewOf = (bytes: Uint8Array): DataView => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

function matchesText(bytes: Uint8Array, offset: number, text: string): boolean {
	if (offset + text.length > bytes.length) return false;
	for (let i = 0; i < text.length; i++) if (bytes[offset + i] !== text.charCodeAt(i)) return false;
	return true;
}

/* ------------------------------ EXIF / TIFF ------------------------------ */

const TAG_X_RESOLUTION = 0x011a;
const TAG_Y_RESOLUTION = 0x011b;
const TAG_RESOLUTION_UNIT = 0x0128;

interface TiffResolution {
	little: boolean;
	xOffset: number | null;
	yOffset: number | null;
	unitOffset: number | null;
}

/** Finds the resolution tags of the main image (IFD0); null when `tiff` is not a TIFF block. */
function locateTiffResolution(tiff: Uint8Array): TiffResolution | null {
	if (tiff.length < 14) return null;
	const little = tiff[0] === 0x49 && tiff[1] === 0x49;
	if (!little && !(tiff[0] === 0x4d && tiff[1] === 0x4d)) return null;
	const view = viewOf(tiff);
	if (view.getUint16(2, little) !== 42) return null;
	const ifd = view.getUint32(4, little);
	if (ifd + 2 > tiff.length) return null;
	const found: TiffResolution = { little, xOffset: null, yOffset: null, unitOffset: null };
	const count = view.getUint16(ifd, little);
	for (let i = 0; i < count; i++) {
		const entry = ifd + 2 + i * 12;
		if (entry + 12 > tiff.length) break;
		const tag = view.getUint16(entry, little);
		const type = view.getUint16(entry + 2, little);
		if ((tag === TAG_X_RESOLUTION || tag === TAG_Y_RESOLUTION) && type === 5) {
			const offset = view.getUint32(entry + 8, little);
			if (offset + 8 > tiff.length) continue;
			if (tag === TAG_X_RESOLUTION) found.xOffset = offset;
			else found.yOffset = offset;
		} else if (tag === TAG_RESOLUTION_UNIT && type === 3) {
			found.unitOffset = entry + 8;
		}
	}
	return found;
}

function readTiffDensity(tiff: Uint8Array): { x: number; y: number } | null {
	const at = locateTiffResolution(tiff);
	if (!at || at.xOffset === null || at.yOffset === null) return null;
	const view = viewOf(tiff);
	const unit = at.unitOffset === null ? 2 : view.getUint16(at.unitOffset, at.little);
	// Unit 1 means "no absolute unit": the numbers are only an aspect ratio.
	if (unit !== 2 && unit !== 3) return null;
	const rational = (offset: number) => view.getUint32(offset, at.little) / view.getUint32(offset + 4, at.little);
	const factor = unit === 3 ? CM_PER_INCH : 1;
	const x = rational(at.xOffset) * factor;
	const y = rational(at.yOffset) * factor;
	return Number.isFinite(x) && Number.isFinite(y) && x > 0 && y > 0 ? { x, y } : null;
}

/** Overwrites both resolution tags in place. False when the block has none to overwrite. */
function writeTiffDensity(tiff: Uint8Array, dpi: number): boolean {
	const at = locateTiffResolution(tiff);
	if (!at || at.xOffset === null || at.yOffset === null) return false;
	const view = viewOf(tiff);
	for (const offset of [at.xOffset, at.yOffset]) {
		view.setUint32(offset, dpi, at.little);
		view.setUint32(offset + 4, 1, at.little);
	}
	if (at.unitOffset !== null) view.setUint16(at.unitOffset, 2, at.little);
	return true;
}

/* --------------------------------- JPEG ---------------------------------- */

interface Segment {
	marker: number;
	/** Offset of the 0xFF byte. */
	start: number;
	/** First payload byte, after the marker and the length field. */
	data: number;
	end: number;
}

/** The marker segments before the first scan. */
function jpegSegments(bytes: Uint8Array): Segment[] {
	const segments: Segment[] = [];
	let offset = 2;
	while (offset + 4 <= bytes.length) {
		if (bytes[offset] !== 0xff) throw new Error("This JPEG is damaged: a marker is missing.");
		const marker = bytes[offset + 1];
		if (marker === 0xff) {
			offset++; // fill byte
			continue;
		}
		if (marker === 0xda || marker === 0xd9) break;
		if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
			offset += 2;
			continue;
		}
		const length = (bytes[offset + 2] << 8) | bytes[offset + 3];
		const end = offset + 2 + length;
		if (length < 2 || end > bytes.length) throw new Error("This JPEG is damaged: a segment runs past the end of the file.");
		segments.push({ marker, start: offset, data: offset + 4, end });
		offset = end;
	}
	return segments;
}

const isJfif = (bytes: Uint8Array, s: Segment) =>
	s.marker === 0xe0 && s.end - s.data >= 14 && matchesText(bytes, s.data, "JFIF\0");
const isExif = (bytes: Uint8Array, s: Segment) => s.marker === 0xe1 && matchesText(bytes, s.data, "Exif\0\0");
const isPhotoshop = (bytes: Uint8Array, s: Segment) =>
	s.marker === 0xed && matchesText(bytes, s.data, "Photoshop 3.0\0");
/** Adobe marker with transform 0: the channels are RGB, which a JFIF header would misdescribe as YCbCr. */
const isAdobeRgb = (bytes: Uint8Array, s: Segment) =>
	s.marker === 0xee && s.end - s.data >= 12 && matchesText(bytes, s.data, "Adobe") && bytes[s.data + 11] === 0;

/** Offset of the 16-byte ResolutionInfo record inside a Photoshop APP13 segment. */
function photoshopResolutionOffset(bytes: Uint8Array, s: Segment): number | null {
	const view = viewOf(bytes);
	let offset = s.data + 14;
	while (offset + 12 <= s.end && matchesText(bytes, offset, "8BIM")) {
		const id = view.getUint16(offset + 4);
		const nameLength = bytes[offset + 6];
		const nameBytes = (nameLength + 2) & ~1; // length byte + name, padded to even
		const sizeAt = offset + 6 + nameBytes;
		if (sizeAt + 4 > s.end) return null;
		const size = view.getUint32(sizeAt);
		const data = sizeAt + 4;
		if (id === 0x03ed && size >= 16 && data + 16 <= s.end) return data;
		offset = data + size + (size & 1);
	}
	return null;
}

function readJpegDensity(bytes: Uint8Array): Omit<DensityInfo, "format"> {
	const segments = jpegSegments(bytes);
	const view = viewOf(bytes);
	const jfif = segments.find((s) => isJfif(bytes, s));
	if (jfif) {
		const unit = bytes[jfif.data + 7];
		const x = view.getUint16(jfif.data + 8);
		const y = view.getUint16(jfif.data + 10);
		if ((unit === 1 || unit === 2) && x > 0 && y > 0) {
			const factor = unit === 2 ? CM_PER_INCH : 1;
			return { x: x * factor, y: y * factor, source: "JFIF" };
		}
	}
	const exif = segments.find((s) => isExif(bytes, s));
	const fromExif = exif && readTiffDensity(bytes.subarray(exif.data + 6, exif.end));
	if (fromExif) return { ...fromExif, source: "EXIF" };
	for (const s of segments) {
		const at = isPhotoshop(bytes, s) ? photoshopResolutionOffset(bytes, s) : null;
		if (at !== null) return { x: view.getUint32(at) / 65536, y: view.getUint32(at + 8) / 65536, source: "Photoshop" };
	}
	return { x: null, y: null, source: null };
}

function jfifSegment(dpi: number): Uint8Array {
	const hi = dpi >> 8;
	const lo = dpi & 0xff;
	// Marker, length 16, "JFIF\0", version 1.01, units 1 (inch), X, Y, no thumbnail.
	return Uint8Array.of(0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 1, hi, lo, hi, lo, 0, 0);
}

function insertAt(bytes: Uint8Array, offset: number, part: Uint8Array): Uint8Array {
	const out = new Uint8Array(bytes.length + part.length);
	out.set(bytes.subarray(0, offset));
	out.set(part, offset);
	out.set(bytes.subarray(offset), offset + part.length);
	return out;
}

function setJpegDensity(source: Uint8Array, dpi: number): Uint8Array {
	const bytes = source.slice();
	const segments = jpegSegments(bytes);
	const view = viewOf(bytes);
	let written = false;
	for (const s of segments) {
		if (isJfif(bytes, s)) {
			bytes[s.data + 7] = 1;
			view.setUint16(s.data + 8, dpi);
			view.setUint16(s.data + 10, dpi);
			written = true;
		} else if (isExif(bytes, s)) {
			if (writeTiffDensity(bytes.subarray(s.data + 6, s.end), dpi)) written = true;
		} else if (isPhotoshop(bytes, s)) {
			const at = photoshopResolutionOffset(bytes, s);
			if (at !== null) {
				view.setUint32(at, dpi * 65536);
				view.setUint16(at + 4, 1); // pixels per inch
				view.setUint32(at + 8, dpi * 65536);
				view.setUint16(at + 12, 1);
				written = true;
			}
		}
	}
	if (written) return bytes;
	if (segments.some((s) => isAdobeRgb(bytes, s))) {
		throw new Error("This JPEG stores raw RGB color and has no DPI field to change. Save it again as a normal JPEG or PNG first.");
	}
	return insertAt(bytes, 2, jfifSegment(dpi));
}

/* ---------------------------------- PNG ---------------------------------- */

const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
	let c = n;
	for (let bit = 0; bit < 8; bit++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
	return c;
});

function crc32(bytes: Uint8Array): number {
	let crc = 0xffffffff;
	for (const byte of bytes) crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ byte) & 0xff];
	return (crc ^ 0xffffffff) >>> 0;
}

interface PngChunk {
	type: string;
	start: number;
	data: number;
	/** End of the data; the 4-byte CRC follows. */
	dataEnd: number;
}

/** Chunks up to and including the first IDAT; density chunks must come before it. */
function pngHeaderChunks(bytes: Uint8Array): PngChunk[] {
	const view = viewOf(bytes);
	const chunks: PngChunk[] = [];
	let offset = PNG_SIGNATURE.length;
	while (offset + 12 <= bytes.length) {
		const length = view.getUint32(offset);
		const dataEnd = offset + 8 + length;
		if (dataEnd + 4 > bytes.length) throw new Error("This PNG is damaged: a chunk runs past the end of the file.");
		const type = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8));
		chunks.push({ type, start: offset, data: offset + 8, dataEnd });
		if (type === "IDAT" || type === "IEND") break;
		offset = dataEnd + 4;
	}
	if (chunks[0]?.type !== "IHDR") throw new Error("This PNG is damaged: its header chunk is missing.");
	return chunks;
}

/** pHYs holds whole pixels per metre, so 300 DPI is stored as 11811 (299.9994 DPI). */
export const dpiToPixelsPerMetre = (dpi: number): number => Math.round(dpi / METRES_PER_INCH);

function physChunk(dpi: number): Uint8Array {
	const chunk = new Uint8Array(21);
	const view = viewOf(chunk);
	view.setUint32(0, 9);
	chunk.set([0x70, 0x48, 0x59, 0x73], 4); // "pHYs"
	const perMetre = dpiToPixelsPerMetre(dpi);
	view.setUint32(8, perMetre);
	view.setUint32(12, perMetre);
	chunk[16] = 1; // unit: metre
	view.setUint32(17, crc32(chunk.subarray(4, 17)));
	return chunk;
}

function readPngDensity(bytes: Uint8Array): Omit<DensityInfo, "format"> {
	const view = viewOf(bytes);
	const chunks = pngHeaderChunks(bytes);
	const phys = chunks.find((c) => c.type === "pHYs" && c.dataEnd - c.data === 9);
	if (phys && bytes[phys.data + 8] === 1) {
		const x = view.getUint32(phys.data) * METRES_PER_INCH;
		const y = view.getUint32(phys.data + 4) * METRES_PER_INCH;
		if (x > 0 && y > 0) return { x, y, source: "pHYs" };
	}
	const exif = chunks.find((c) => c.type === "eXIf");
	const fromExif = exif && readTiffDensity(bytes.subarray(exif.data, exif.dataEnd));
	return fromExif ? { ...fromExif, source: "EXIF" } : { x: null, y: null, source: null };
}

function setPngDensity(source: Uint8Array, dpi: number): Uint8Array {
	const bytes = source.slice();
	const parts: Uint8Array[] = [bytes.subarray(0, PNG_SIGNATURE.length)];
	let tail = PNG_SIGNATURE.length;
	for (const chunk of pngHeaderChunks(bytes)) {
		const end = chunk.dataEnd + 4;
		tail = end;
		if (chunk.type === "pHYs") continue;
		if (chunk.type === "eXIf" && writeTiffDensity(bytes.subarray(chunk.data, chunk.dataEnd), dpi)) {
			viewOf(bytes).setUint32(chunk.dataEnd, crc32(bytes.subarray(chunk.start + 4, chunk.dataEnd)));
		}
		parts.push(bytes.subarray(chunk.start, end));
		if (chunk.type === "IHDR") parts.push(physChunk(dpi));
	}
	parts.push(bytes.subarray(tail));
	const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
	let offset = 0;
	for (const part of parts) {
		out.set(part, offset);
		offset += part.length;
	}
	return out;
}

/* --------------------------------- public --------------------------------- */

export function readDensity(bytes: Uint8Array): DensityInfo | null {
	const format = detectDensityFormat(bytes);
	if (!format) return null;
	return { format, ...(format === "jpeg" ? readJpegDensity(bytes) : readPngDensity(bytes)) };
}

/** Returns a copy of the file with its density set to `dpi`. The picture data is copied byte for byte. */
export function setDensity(bytes: Uint8Array, dpi: number): Uint8Array {
	const value = Math.round(dpi);
	if (!Number.isFinite(value) || value < MIN_DPI || value > MAX_DPI) {
		throw new Error(`Use a DPI from ${MIN_DPI} to ${MAX_DPI}.`);
	}
	const format = detectDensityFormat(bytes);
	if (format === "jpeg") return setJpegDensity(bytes, value);
	if (format === "png") return setPngDensity(bytes, value);
	throw new Error("Only JPEG and PNG files can carry a DPI value here.");
}
