/**
 * @file src/lib/image/base64-image.ts
 * @description Turns pasted Base64, a data URI, an img tag or a CSS url() into
 * image bytes, and names the format from the bytes themselves instead of the
 * label in front of them. Pure; tested in
 * tests/unit/base64-to-image-converter.test.ts.
 */

export interface ImageKind {
	mime: string;
	extension: string;
	name: string;
}

export interface DecodedImage extends ImageKind {
	bytes: Uint8Array;
	/** Type written in the data URI, when there was one. */
	declared: string;
}

const KINDS: [name: string, mime: string, extension: string, matches: (bytes: Uint8Array) => boolean][] = [
	["PNG", "image/png", "png", (b) => starts(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
	["JPEG", "image/jpeg", "jpg", (b) => starts(b, [0xff, 0xd8, 0xff])],
	["GIF", "image/gif", "gif", (b) => ascii(b, 0, 4) === "GIF8"],
	["WebP", "image/webp", "webp", (b) => ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 4) === "WEBP"],
	["AVIF", "image/avif", "avif", (b) => ascii(b, 4, 4) === "ftyp" && /^avi[fs]/.test(ascii(b, 8, 4))],
	["HEIC", "image/heic", "heic", (b) => ascii(b, 4, 4) === "ftyp" && /^(heic|heix|hevc|mif1|msf1)/.test(ascii(b, 8, 4))],
	["BMP", "image/bmp", "bmp", (b) => ascii(b, 0, 2) === "BM"],
	["ICO", "image/x-icon", "ico", (b) => starts(b, [0, 0, 1, 0])],
	["TIFF", "image/tiff", "tif", (b) => starts(b, [0x49, 0x49, 0x2a, 0]) || starts(b, [0x4d, 0x4d, 0, 0x2a])],
	["SVG", "image/svg+xml", "svg", (b) => /^\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*(?:<!DOCTYPE svg[^>]*>\s*)?<svg[\s>]/i.test(new TextDecoder().decode(b.subarray(0, 4096)).replace(/^\uFEFF/, ""))],
];

function starts(bytes: Uint8Array, signature: number[]): boolean {
	return bytes.length >= signature.length && signature.every((value, i) => bytes[i] === value);
}

function ascii(bytes: Uint8Array, from: number, length: number): string {
	return String.fromCharCode(...bytes.subarray(from, from + length));
}

export function imageKind(bytes: Uint8Array): ImageKind | null {
	const found = KINDS.find(([, , , matches]) => matches(bytes));
	return found ? { name: found[0], mime: found[1], extension: found[2] } : null;
}

/** True when the end of the file is missing, which happens when a long string is copied only in part. */
export function isCutShort(bytes: Uint8Array, { name }: Pick<ImageKind, "name">): boolean {
	const tail = bytes.subarray(-64);
	switch (name) {
		case "PNG":
			return !ascii(tail, 0, tail.length).includes("IEND");
		case "JPEG":
			// The end marker is not always the very last thing: cameras add data after it.
			return !bytes.some((value, i) => value === 0xff && bytes[i + 1] === 0xd9);
		case "GIF":
			return !tail.includes(0x3b);
		case "WebP":
			return bytes.length < new DataView(bytes.buffer, bytes.byteOffset).getUint32(4, true) + 8;
		case "SVG":
			return !/<\/svg\s*>|<svg[^>]*\/>\s*$/i.test(new TextDecoder().decode(tail));
		default:
			return false;
	}
}

/** Names of common files people paste by mistake, for a useful message. */
function otherFile(bytes: Uint8Array): string {
	if (ascii(bytes, 0, 4) === "%PDF") return "a PDF";
	if (ascii(bytes, 0, 2) === "PK") return "a ZIP or Office file";
	if (ascii(bytes, 0, 3) === "ID3") return "an MP3";
	return "";
}

/** Pulls the data URI or the bare Base64 out of whatever was pasted around it. */
function unwrap(input: string): string {
	const text = input.trim();
	const uri = /data:[a-z\d.+/;=-]*,[^"'`)>\\]*/i.exec(text);
	if (uri) {
		// Inside an unquoted or single-quoted SVG address, quotes and brackets belong to the picture.
		return /^data:image\/svg\+xml(?!;base64)/i.test(uri[0]) && text.toLowerCase().startsWith("data:") ? text : uri[0];
	}
	return text.replace(/^["'`]+|["'`,;]+$/g, "");
}

/** Throws an Error whose message is meant for the visitor. */
export function decodeBase64Image(input: string): DecodedImage {
	const text = unwrap(input);
	if (!text) throw new Error("Paste a Base64 string or a data URI first.");
	let declared = "";
	let body = text;
	let bytes: Uint8Array;
	const uri = /^data:([^,]*),/i.exec(text);
	if (uri) {
		declared = uri[1].split(";")[0].toLowerCase();
		body = text.slice(uri[0].length);
	}
	if (uri && !/;\s*base64\s*$/i.test(uri[1])) {
		// SVG is often written as plain or percent-encoded text instead of Base64.
		let plain = body;
		try {
			plain = decodeURIComponent(body);
		} catch {
			// A lone % sign: the text was never encoded.
		}
		bytes = new TextEncoder().encode(plain);
	} else {
		// Line breaks come from email and PEM style wrapping; - and _ from the URL-safe alphabet.
		const clean = (/%[\da-f]{2}/i.test(body) ? body.replace(/%([\da-f]{2})/gi, (_, hex) => String.fromCharCode(Number.parseInt(hex, 16))) : body)
			.replace(/\\[nr]|\s+/g, "")
			.replace(/-/g, "+")
			.replace(/_/g, "/")
			.replace(/=+$/, "");
		if (!clean) throw new Error("There is nothing after the comma. The data URI is empty.");
		const wrong = /[^A-Za-z\d+/]/.exec(clean);
		if (wrong) throw new Error(`This is not Base64: "${wrong[0]}" at character ${wrong.index + 1} is not in its alphabet.`);
		if (clean.length % 4 === 1) throw new Error(`The string is cut short: ${clean.length} characters cannot be a whole Base64 string. Copy it again from start to end.`);
		const binary = atob(clean);
		bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
	}
	const kind = imageKind(bytes);
	if (!kind) {
		const other = otherFile(bytes);
		throw new Error(other ? `This decodes to ${other}, not to a picture.` : "This decodes, but the result is not a picture in a known format. The start of the string may be missing.");
	}
	return { ...kind, bytes, declared };
}

/** Length of the Base64 text for a file of `bytes` bytes, padding included. */
export const base64Length = (bytes: number): number => 4 * Math.ceil(bytes / 3);
