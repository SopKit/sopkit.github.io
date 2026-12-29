/**
 * @file src/lib/image/strip-metadata.ts
 * @description Cuts metadata out of JPEG, PNG, WebP and GIF files without
 * decoding the picture: the compressed image data is copied byte for byte.
 *
 * Each format keeps an allow list (what a decoder needs to show the picture)
 * and drops everything else, so a block this file has never heard of is
 * removed and not kept by accident. Pure; tested in
 * tests/unit/image-metadata-remover.test.ts.
 */

export type StripFormat = "jpeg" | "png" | "webp" | "gif";
export type SniffedFormat = StripFormat | "heic" | "avif" | "bmp" | "tiff" | "jxl" | "svg";

export interface MetadataBlock {
	label: string;
	bytes: number;
}

export interface StripOptions {
	/** Also drop the ICC profile. Colours of wide-gamut photos then change. */
	removeColorProfile?: boolean;
}

export interface StripResult {
	bytes: Uint8Array<ArrayBuffer>;
	format: StripFormat;
	removed: MetadataBlock[];
	/** What a reader can still find besides the picture, in plain words. */
	kept: string[];
	/** EXIF rotation, 1 to 8. Values above 1 are written back as the only tag. */
	orientation: number;
}

const latin = (bytes: Uint8Array, start: number, length: number): string =>
	String.fromCharCode(...bytes.subarray(start, start + length));

const viewOf = (bytes: Uint8Array): DataView => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

export function sniffFormat(bytes: Uint8Array): SniffedFormat | null {
	if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
	if (latin(bytes, 0, 8) === "\x89PNG\r\n\x1a\n") return "png";
	if (latin(bytes, 0, 4) === "RIFF" && latin(bytes, 8, 4) === "WEBP") return "webp";
	if (/^GIF8[79]a$/.test(latin(bytes, 0, 6))) return "gif";
	if (latin(bytes, 4, 4) === "ftyp") {
		const brand = latin(bytes, 8, 4);
		if (/^avi[fs]$/.test(brand)) return "avif";
		if (/^(hei[cxms]|hev[cxms]|mif1|msf1)$/.test(brand)) return "heic";
		return null;
	}
	if (latin(bytes, 0, 2) === "BM") return "bmp";
	if (["II*\0", "MM\0*"].includes(latin(bytes, 0, 4))) return "tiff";
	if (latin(bytes, 0, 2) === "\xff\x0a" || latin(bytes, 4, 8) === "JXL \r\n\x87\n") return "jxl";
	if (/<svg[\s>]/i.test(latin(bytes, 0, Math.min(bytes.length, 4096)))) return "svg";
	return null;
}

/* ---------------------------- EXIF rotation ---------------------------- */

/** Reads the rotation tag from a TIFF block; 1 when there is none or it makes no sense. */
export function readOrientation(tiff: Uint8Array): number {
	if (tiff.length < 14) return 1;
	const order = latin(tiff, 0, 2);
	if (order !== "II" && order !== "MM") return 1;
	const little = order === "II";
	const view = viewOf(tiff);
	const start = view.getUint32(4, little);
	if (start + 2 > tiff.length) return 1;
	const count = view.getUint16(start, little);
	for (let i = 0; i < count; i++) {
		const entry = start + 2 + i * 12;
		if (entry + 12 > tiff.length) break;
		if (view.getUint16(entry, little) !== 0x0112) continue;
		const value = view.getUint16(entry + 8, little);
		return value >= 1 && value <= 8 ? value : 1;
	}
	return 1;
}

/** A 26-byte TIFF block that holds the rotation tag and nothing else. */
export const rotationOnlyTiff = (orientation: number): Uint8Array =>
	Uint8Array.of(0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, orientation, 0, 0, 0, 0, 0, 0);

const withoutExifHeader = (bytes: Uint8Array): Uint8Array =>
	latin(bytes, 0, 6) === "Exif\0\0" ? bytes.subarray(6) : bytes;

const isRotationOnly = (tiff: Uint8Array): boolean => {
	const expected = rotationOnlyTiff(readOrientation(tiff));
	return tiff.length === expected.length && expected.every((byte, index) => byte === tiff[index]);
};

function join(parts: Uint8Array[]): Uint8Array<ArrayBuffer> {
	const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
	let offset = 0;
	for (const part of parts) {
		out.set(part, offset);
		offset += part.length;
	}
	return out;
}

const damaged = (kind: string) => new Error(`This ${kind} file is damaged or incomplete, so its blocks cannot be separated safely.`);

/* --------------------------------- JPEG --------------------------------- */

const jpegSegment = (marker: number, data: Uint8Array): Uint8Array =>
	join([Uint8Array.of(0xff, marker, (data.length + 2) >> 8, (data.length + 2) & 255), data]);

function jpegLabel(marker: number, data: Uint8Array): string {
	const head = latin(data, 0, Math.min(40, data.length));
	if (marker === 0xe1 && head.startsWith("Exif")) return "EXIF";
	if (marker === 0xe1 && head.startsWith("http://ns.adobe.com/xap/")) return "XMP";
	if (marker === 0xe1 && head.startsWith("http://ns.adobe.com/xmp/extension/")) return "Extended XMP";
	if (marker === 0xed) return "IPTC / Photoshop";
	if (marker === 0xfe) return "Comment";
	if (marker === 0xe2 && head.startsWith("MPF")) return "Index of extra pictures (MPF)";
	if (marker === 0xeb) return "Content credentials (C2PA)";
	if (marker === 0xe0) return "JFIF extension";
	return `Application block APP${marker - 0xe0}`;
}

function stripJpeg(bytes: Uint8Array, options: StripOptions): StripResult {
	const view = viewOf(bytes);
	const parts: Uint8Array[] = [bytes.subarray(0, 2)];
	const removed: MetadataBlock[] = [];
	const kept = new Set<string>();
	let orientation = 1;
	let offset = 2;
	let sawScan = false;
	let ended = false;

	while (offset < bytes.length) {
		if (bytes[offset] !== 0xff) {
			if (sawScan) break;
			throw damaged("JPEG");
		}
		let at = offset + 1;
		while (bytes[at] === 0xff) at++;
		const marker = bytes[at];
		if (marker === 0xd9) {
			parts.push(Uint8Array.of(0xff, 0xd9));
			offset = at + 1;
			ended = true;
			break;
		}
		if (at + 3 > bytes.length) throw damaged("JPEG");
		const end = at + 1 + view.getUint16(at + 1);
		if (end > bytes.length || end < at + 3) throw damaged("JPEG");
		const data = bytes.subarray(at + 3, end);

		if (marker === 0xda) {
			sawScan = true;
			// The scan runs until a marker that is neither a stuffed zero nor a restart marker.
			let cursor = end;
			while (cursor < bytes.length) {
				if (bytes[cursor] === 0xff) {
					const next = bytes[cursor + 1];
					if (next === undefined || (next !== 0 && next !== 0xff && !(next >= 0xd0 && next <= 0xd7))) break;
				}
				cursor++;
			}
			parts.push(bytes.subarray(offset, cursor));
			offset = cursor;
			continue;
		}

		const isApp = marker >= 0xe0 && marker <= 0xef;
		if (!isApp && marker !== 0xfe) {
			parts.push(jpegSegment(marker, data));
		} else if (marker === 0xe0 && latin(data, 0, 5) === "JFIF\0" && data.length >= 14) {
			const plain = data.slice(0, 14);
			plain[12] = 0;
			plain[13] = 0;
			parts.push(jpegSegment(marker, plain));
			if (data.length > 14) removed.push({ label: "JFIF thumbnail", bytes: data.length - 14 });
		} else if (marker === 0xee && latin(data, 0, 5) === "Adobe") {
			// Says how the colour channels are stored. Without it CMYK files show wrong colours.
			parts.push(jpegSegment(marker, data.subarray(0, 12)));
		} else if (marker === 0xe2 && latin(data, 0, 12) === "ICC_PROFILE\0" && !options.removeColorProfile) {
			parts.push(jpegSegment(marker, data));
			kept.add("Color profile");
		} else {
			const isExif = marker === 0xe1 && latin(data, 0, 6) === "Exif\0\0";
			if (isExif && isRotationOnly(data.subarray(6))) {
				orientation = readOrientation(data.subarray(6));
			} else {
				const isProfile = marker === 0xe2 && latin(data, 0, 12) === "ICC_PROFILE\0";
				if (isExif) orientation = readOrientation(data.subarray(6));
				removed.push({ label: isProfile ? "Color profile" : jpegLabel(marker, data), bytes: end - offset });
			}
		}
		offset = end;
	}

	if (!sawScan) throw damaged("JPEG");
	if (ended && offset < bytes.length) {
		removed.push({ label: "Data after the end of the picture (video or second picture)", bytes: bytes.length - offset });
	}
	if (orientation > 1) {
		parts.splice(1, 0, jpegSegment(0xe1, join([Uint8Array.of(0x45, 0x78, 0x69, 0x66, 0, 0), rotationOnlyTiff(orientation)])));
		kept.add("Rotation tag");
	}
	return { bytes: join(parts), format: "jpeg", removed, kept: [...kept], orientation };
}

/* ---------------------------------- PNG --------------------------------- */

const PNG_KEEP = new Set([
	"IHDR", "PLTE", "IDAT", "IEND", "tRNS", "cHRM", "gAMA", "sBIT", "sRGB", "cICP", "mDCV", "cLLI", "mDCv", "cLLi",
	"bKGD", "hIST", "pHYs", "sPLT", "acTL", "fcTL", "fdAT",
]);
const PNG_LABELS: Record<string, string> = {
	eXIf: "EXIF",
	tIME: "Time of last change",
	caBX: "Content credentials (C2PA)",
	iCCP: "Color profile",
};

const crcTable = Uint32Array.from({ length: 256 }, (_, byte) => {
	let value = byte;
	for (let bit = 0; bit < 8; bit++) value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0);
	return value;
});

function pngChunk(type: string, data: Uint8Array): Uint8Array {
	const out = new Uint8Array(data.length + 12);
	const view = viewOf(out);
	view.setUint32(0, data.length);
	for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
	out.set(data, 8);
	let crc = 0xffffffff;
	for (let i = 4; i < data.length + 8; i++) crc = (crc >>> 8) ^ crcTable[(crc ^ out[i]) & 255];
	view.setUint32(data.length + 8, (crc ^ 0xffffffff) >>> 0);
	return out;
}

function pngLabel(type: string, data: Uint8Array): string {
	if (!["tEXt", "zTXt", "iTXt"].includes(type)) return PNG_LABELS[type] ?? `Private chunk ${type}`;
	const end = data.indexOf(0);
	const keyword = latin(data, 0, end > 0 && end < 80 ? end : 0);
	return keyword === "XML:com.adobe.xmp" ? "XMP" : `Text “${keyword}”`;
}

function stripPng(bytes: Uint8Array, options: StripOptions): StripResult {
	const view = viewOf(bytes);
	const parts: Uint8Array[] = [bytes.subarray(0, 8)];
	const removed: MetadataBlock[] = [];
	const kept = new Set<string>();
	let orientation = 1;
	let offset = 8;
	let ended = false;
	while (offset + 12 <= bytes.length) {
		const length = view.getUint32(offset);
		const end = offset + 12 + length;
		if (end > bytes.length) throw damaged("PNG");
		const type = latin(bytes, offset + 4, 4);
		const data = bytes.subarray(offset + 8, offset + 8 + length);
		if (PNG_KEEP.has(type) || (type === "iCCP" && !options.removeColorProfile)) {
			parts.push(bytes.subarray(offset, end));
			if (type === "iCCP") kept.add("Color profile");
			if (type === "pHYs") kept.add("Print resolution");
		} else if (type === "eXIf" && isRotationOnly(data)) {
			orientation = readOrientation(data);
		} else {
			if (type === "eXIf") orientation = readOrientation(withoutExifHeader(data));
			removed.push({ label: pngLabel(type, data), bytes: end - offset });
		}
		offset = end;
		if (type === "IEND") {
			ended = true;
			break;
		}
	}
	if (!ended) throw damaged("PNG");
	if (offset < bytes.length) removed.push({ label: "Data after the end of the picture", bytes: bytes.length - offset });
	if (orientation > 1) {
		parts.splice(2, 0, pngChunk("eXIf", rotationOnlyTiff(orientation)));
		kept.add("Rotation tag");
	}
	return { bytes: join(parts), format: "png", removed, kept: [...kept], orientation };
}

/* --------------------------------- WebP --------------------------------- */

const WEBP_KEEP = new Set(["VP8 ", "VP8L", "VP8X", "ALPH", "ANIM", "ANMF"]);
const WEBP_LABELS: Record<string, string> = { "EXIF": "EXIF", "XMP ": "XMP", ICCP: "Color profile" };

function stripWebp(bytes: Uint8Array, options: StripOptions): StripResult {
	const view = viewOf(bytes);
	const header = bytes.slice(0, 12);
	const parts: Uint8Array[] = [header];
	const removed: MetadataBlock[] = [];
	const kept = new Set<string>();
	let orientation = 1;
	let extended: Uint8Array | null = null;
	const stop = Math.min(bytes.length, view.getUint32(4, true) + 8);
	let offset = 12;
	while (offset + 8 <= stop) {
		const length = view.getUint32(offset + 4, true);
		// A missing pad byte at the very end is common and harmless.
		const end = Math.min(offset + 8 + length + (length % 2), bytes.length);
		if (offset + 8 + length > bytes.length) throw damaged("WebP");
		const type = latin(bytes, offset, 4);
		const data = bytes.subarray(offset + 8, offset + 8 + length);
		if (WEBP_KEEP.has(type) || (type === "ICCP" && !options.removeColorProfile)) {
			const part = bytes.slice(offset, end);
			if (type === "VP8X") extended = part;
			if (type === "ICCP") kept.add("Color profile");
			parts.push(part);
		} else {
			const tiff = withoutExifHeader(data);
			if (type === "EXIF") orientation = readOrientation(tiff);
			if (type !== "EXIF" || !isRotationOnly(tiff)) {
				removed.push({ label: WEBP_LABELS[type] ?? `Unknown block ${type.trim()}`, bytes: end - offset });
			}
		}
		offset = end;
	}
	if (parts.length < 2) throw damaged("WebP");
	if (offset < bytes.length) removed.push({ label: "Data after the end of the picture", bytes: bytes.length - offset });
	const keepsRotation = orientation > 1 && extended !== null;
	if (keepsRotation) {
		const tiff = rotationOnlyTiff(orientation);
		parts.push(Uint8Array.of(0x45, 0x58, 0x49, 0x46, tiff.length, 0, 0, 0), tiff);
		kept.add("Rotation tag");
	}
	if (extended) {
		// VP8X announces the blocks that follow: 0x20 profile, 0x08 EXIF, 0x04 XMP.
		extended[8] &= ~(0x04 | 0x08 | (options.removeColorProfile ? 0x20 : 0));
		if (keepsRotation) extended[8] |= 0x08;
	}
	const out = join(parts);
	viewOf(out).setUint32(4, out.length - 8, true);
	return { bytes: out, format: "webp", removed, kept: [...kept], orientation };
}

/* ---------------------------------- GIF --------------------------------- */

function stripGif(bytes: Uint8Array, options: StripOptions): StripResult {
	const parts: Uint8Array[] = [];
	const removed: MetadataBlock[] = [];
	const kept = new Set<string>();
	const tableBytes = (packed: number) => (packed & 0x80 ? 3 * 2 ** ((packed & 7) + 1) : 0);
	const afterSubBlocks = (from: number): number => {
		let at = from;
		while (at < bytes.length && bytes[at] !== 0) at += bytes[at] + 1;
		if (at >= bytes.length) throw damaged("GIF");
		return at + 1;
	};
	let offset = 13 + tableBytes(bytes[10]);
	parts.push(bytes.subarray(0, offset));
	let ended = false;
	while (offset < bytes.length) {
		const kind = bytes[offset];
		if (kind === 0x3b) {
			parts.push(Uint8Array.of(0x3b));
			offset++;
			ended = true;
			break;
		}
		if (kind === 0x2c) {
			const end = afterSubBlocks(offset + 11 + tableBytes(bytes[offset + 9]));
			parts.push(bytes.subarray(offset, end));
			offset = end;
			continue;
		}
		if (kind !== 0x21) throw damaged("GIF");
		const label = bytes[offset + 1];
		const end = afterSubBlocks(offset + 2);
		const app = label === 0xff ? latin(bytes, offset + 3, 11) : "";
		const isProfile = app === "ICCRGBG1012";
		if (label === 0xf9 || app === "NETSCAPE2.0" || app === "ANIMEXTS1.0" || (isProfile && !options.removeColorProfile)) {
			parts.push(bytes.subarray(offset, end));
			if (isProfile) kept.add("Color profile");
		} else {
			const name =
				label === 0xfe ? "Comment" : app === "XMP DataXMP" ? "XMP" : isProfile ? "Color profile" : label === 0xff ? `Application block ${app.trim()}` : "Text block";
			removed.push({ label: name, bytes: end - offset });
		}
		offset = end;
	}
	if (!ended) throw damaged("GIF");
	if (offset < bytes.length) removed.push({ label: "Data after the end of the picture", bytes: bytes.length - offset });
	return { bytes: join(parts), format: "gif", removed, kept: [...kept], orientation: 1 };
}

/* --------------------------------- Entry -------------------------------- */

const STRIPPERS: Record<StripFormat, (bytes: Uint8Array, options: StripOptions) => StripResult> = {
	jpeg: stripJpeg,
	png: stripPng,
	webp: stripWebp,
	gif: stripGif,
};

export const canStrip = (format: SniffedFormat | null): format is StripFormat => format !== null && format in STRIPPERS;

export function stripMetadata(bytes: Uint8Array, options: StripOptions = {}): StripResult {
	const format = sniffFormat(bytes);
	if (!canStrip(format)) throw new Error("Only JPEG, PNG, WebP and GIF files can be cleaned without redrawing them.");
	return STRIPPERS[format](bytes, options);
}

/** Reads a finished file again and lists what is still removable. An empty list is the proof that the file is clean. */
export const findMetadata = (bytes: Uint8Array): MetadataBlock[] => stripMetadata(bytes).removed;
