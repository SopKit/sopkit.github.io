/**
 * @file src/lib/image/convert-formats.ts
 * @description Pure logic of the image format converters: what a file really
 * is (from its bytes, not its name), output size, page lists, file names, and
 * moving the EXIF block of a photo into a new JPG. The browser half is in
 * ./convert-browser. Tested in tests/unit/image-converter.test.ts.
 */

export type SourceKind =
	| "png"
	| "jpeg"
	| "webp"
	| "gif"
	| "bmp"
	| "avif"
	| "heic"
	| "tiff"
	| "svg"
	| "ico"
	| "jxl"
	| "qoi";
export type OutputFormat = "png" | "jpeg" | "webp" | "bmp";

export const KIND_NAME: Record<SourceKind, string> = {
	png: "PNG",
	jpeg: "JPG",
	webp: "WebP",
	gif: "GIF",
	bmp: "BMP",
	avif: "AVIF",
	heic: "HEIC",
	tiff: "TIFF",
	svg: "SVG",
	ico: "ICO",
	jxl: "JPEG XL",
	qoi: "QOI",
};

/** "a PNG", "an SVG". */
export const withArticle = (kind: SourceKind): string => `${["avif", "svg", "ico"].includes(kind) ? "an" : "a"} ${KIND_NAME[kind]}`;

export const EXTENSION: Record<OutputFormat, string> = { png: "png", jpeg: "jpg", webp: "webp", bmp: "bmp" };

/** The largest side a canvas can have in Chrome and Safari. */
export const MAX_SIDE = 16_384;
/** Pictures above this many pixels are refused before decoding; they would crash the tab. */
export const MAX_PIXELS = 120_000_000;

const viewOf = (bytes: Uint8Array) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

function ascii(bytes: Uint8Array, start: number, length: number): string {
	let out = "";
	for (let i = start; i < start + length && i < bytes.length; i++) out += String.fromCharCode(bytes[i]);
	return out;
}

/* ------------------------------------------------------------------ */
/* What is this file?                                                  */
/* ------------------------------------------------------------------ */

export interface Identified {
	kind: SourceKind | null;
	/** Why the file is refused, in words for the visitor. Empty when `kind` is set. */
	problem: string;
	/** More than one frame: only the first can go into a still picture. */
	animated: boolean;
}

const refuse = (problem: string): Identified => ({ kind: null, problem, animated: false });
const accept = (kind: SourceKind, animated = false): Identified => ({ kind, problem: "", animated });

const HEIF_BRANDS = new Set(["heic", "heix", "heim", "heis", "hevc", "hevx", "hevm", "hevs"]);

function identifyIsoFile(bytes: Uint8Array): Identified {
	const size = Math.min(viewOf(bytes).getUint32(0), bytes.length, 256);
	const brands = [ascii(bytes, 8, 4)];
	for (let at = 16; at + 4 <= size; at += 4) brands.push(ascii(bytes, at, 4));
	if (brands.some((brand) => HEIF_BRANDS.has(brand))) return accept("heic");
	if (brands.includes("avif") || brands.includes("avis")) return accept("avif", brands[0] === "avis");
	if (["mif1", "mif2", "msf1"].includes(brands[0])) return accept("heic");
	return refuse("This is a video, not a picture. Take a screenshot of the frame you want, or use a video tool.");
}

/** Reads the type from the file's bytes, because names are often wrong. */
export function identify(bytes: Uint8Array, name = ""): Identified {
	if (bytes.length === 0) return refuse("The file is empty (0 bytes). Copy or download it again.");
	const start4 = ascii(bytes, 0, 4);
	if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return accept("jpeg");
	if (bytes[0] === 0x89 && ascii(bytes, 1, 3) === "PNG") return accept("png", hasPngAnimation(bytes));
	if (start4 === "RIFF" && ascii(bytes, 8, 4) === "WEBP") {
		return accept("webp", ascii(bytes, 12, 4) === "VP8X" && (bytes[20] & 2) !== 0);
	}
	if (start4 === "GIF8") return accept("gif", countGifFrames(bytes) > 1);
	if (bytes.length > 12 && ascii(bytes, 4, 4) === "ftyp") return identifyIsoFile(bytes);
	if (start4 === "II*\0" || start4 === "MM\0*") return accept("tiff");
	if (start4 === "II+\0" || start4 === "MM\0+") return refuse("This is a BigTIFF, a variant for very large scans that is not supported here. Export it as a normal TIFF.");
	if (start4 === "qoif") return accept("qoi");
	if ((bytes[0] === 0xff && bytes[1] === 0x0a) || (bytes[0] === 0 && ascii(bytes, 4, 4) === "JXL ")) return accept("jxl");
	if (bytes[0] === 0 && bytes[1] === 0 && (bytes[2] === 1 || bytes[2] === 2) && bytes[3] === 0 && bytes.length > 22) return accept("ico");
	if (start4.startsWith("BM") && bytes.length > 26) return accept("bmp");
	if (start4 === "%PDF") return refuse("This is a PDF, not a picture. The PDF to JPG converter turns its pages into images.");
	if (start4 === "8BPS") return refuse("This is a Photoshop file. Export it as PNG or TIFF first.");
	if (start4 === "%!PS" || /\.(ai|eps)$/i.test(name)) return refuse("This is an Illustrator or EPS file. Export it as SVG or PNG first.");
	if (start4.startsWith("PK")) return refuse("This is a ZIP or an Office file. Unpack it and add the pictures inside.");
	if (bytes[0] === 0x1f && bytes[1] === 0x8b && /\.svgz$/i.test(name)) return accept("svg");

	const isUtf16 = (bytes[0] === 0xff && bytes[1] === 0xfe) || (bytes[0] === 0xfe && bytes[1] === 0xff);
	const text = ascii(bytes, 0, 65_536).replace(isUtf16 ? /\0/g : /^\u00ef\u00bb\u00bf/, "").replace(/^[\u00ff\u00fe]+/, "").trimStart();
	if (text.startsWith("<")) {
		if (/<svg[\s>]/i.test(text) && !/^<!doctype html|^<html/i.test(text)) return accept("svg");
		return refuse("This is a web page or other text, saved under an image name. Open the page and save the picture itself.");
	}
	return refuse("This is not a picture, or its format is not supported here.");
}

function hasPngAnimation(bytes: Uint8Array): boolean {
	const view = viewOf(bytes);
	for (let at = 8; at + 12 <= bytes.length; at += 12 + view.getUint32(at)) {
		const type = ascii(bytes, at + 4, 4);
		if (type === "acTL") return true;
		if (type === "IDAT") return false;
	}
	return false;
}

/** Counts picture blocks by walking the GIF structure; stops at damage instead of throwing. */
export function countGifFrames(bytes: Uint8Array): number {
	const tableSize = (flags: number) => (flags & 0x80 ? 3 * 2 ** ((flags & 7) + 1) : 0);
	let at = 13 + tableSize(bytes[10] ?? 0);
	let frames = 0;
	const skipBlocks = () => {
		while (at < bytes.length && bytes[at] !== 0) at += bytes[at] + 1;
		at++;
	};
	while (at < bytes.length) {
		const marker = bytes[at];
		if (marker === 0x21) {
			at += 2;
			skipBlocks();
		} else if (marker === 0x2c) {
			frames++;
			at += 10 + tableSize(bytes[at + 9] ?? 0) + 1;
			skipBlocks();
		} else break;
	}
	return frames;
}

/** True when the picture data of a WebP file is stored without loss. */
export function isLosslessWebp(bytes: Uint8Array): boolean {
	if (ascii(bytes, 0, 4) !== "RIFF" || ascii(bytes, 8, 4) !== "WEBP") return false;
	const view = viewOf(bytes);
	for (let at = 12; at + 8 <= bytes.length; ) {
		const type = ascii(bytes, at, 4);
		if (type === "VP8L") return true;
		if (type === "VP8 ") return false;
		const size = view.getUint32(at + 4, true);
		at += 8 + size + (size % 2);
	}
	return false;
}

/** 16 for PNG files with 16 bits per color, else 8 or less. */
export const pngDepth = (bytes: Uint8Array): number => bytes[24] ?? 8;

/* ------------------------------------------------------------------ */
/* Output size                                                         */
/* ------------------------------------------------------------------ */

export interface Size {
	width: number;
	height: number;
}

export type Sizing =
	| { mode: "scale"; factor: number }
	/** Fits inside the box, never stretched. A missing side follows from the other. */
	| { mode: "box"; width: number | null; height: number | null };

export function outputSize(source: Size, sizing: Sizing): Size {
	let factor = 1;
	if (sizing.mode === "scale") factor = sizing.factor;
	else if (sizing.width || sizing.height) {
		factor = Math.min(
			sizing.width ? sizing.width / source.width : Number.POSITIVE_INFINITY,
			sizing.height ? sizing.height / source.height : Number.POSITIVE_INFINITY,
		);
	}
	const size = {
		width: Math.max(1, Math.round(source.width * factor)),
		height: Math.max(1, Math.round(source.height * factor)),
	};
	if (size.width > MAX_SIDE || size.height > MAX_SIDE || size.width * size.height > MAX_PIXELS) {
		throw new Error(
			`The result would be ${size.width.toLocaleString("en-US")} × ${size.height.toLocaleString("en-US")} pixels. The limit is ${MAX_SIDE.toLocaleString("en-US")} per side and ${MAX_PIXELS / 1e6} megapixels in all. Choose a smaller size.`,
		);
	}
	return size;
}

/** Reads a width or height box: blank means "not set", anything else must be a whole number in range. */
export function parseSide(text: string): number | null | "invalid" {
	const trimmed = text.trim();
	if (!trimmed) return null;
	const value = Number(trimmed);
	return Number.isInteger(value) && value >= 1 && value <= MAX_SIDE ? value : "invalid";
}

/* ------------------------------------------------------------------ */
/* Pages of a TIFF                                                     */
/* ------------------------------------------------------------------ */

/** "all", "2" or "1, 3-5" as page numbers without repeats, in the order written. Null when it cannot be read. */
export function parsePages(text: string, count: number): number[] | null {
	const trimmed = text.trim().toLowerCase();
	if (!trimmed || trimmed === "all") return Array.from({ length: count }, (_, index) => index + 1);
	const pages = new Set<number>();
	for (const part of trimmed.split(",")) {
		const match = /^\s*(\d{1,5})\s*(?:-\s*(\d{1,5})\s*)?$/.exec(part);
		if (!match) return null;
		const from = Number(match[1]);
		const to = match[2] ? Number(match[2]) : from;
		if (from < 1 || to < from) return null;
		for (let page = from; page <= Math.min(to, count); page++) pages.add(page);
	}
	return pages.size > 0 ? [...pages] : null;
}

export const isPageList = (text: string): boolean => parsePages(text, 99_999) !== null;

/* ------------------------------------------------------------------ */
/* File names                                                          */
/* ------------------------------------------------------------------ */

/** Name for a result: the old name with the new ending, never one that was used before. */
export function resultName(original: string, format: OutputFormat, taken: ReadonlySet<string>, part = ""): string {
	const base = original.replace(/^.*[\\/]/, "").replace(/\.[^.]+$/, "").trim() || "image";
	const extension = EXTENSION[format];
	const first = `${base}${part}.${extension}`;
	// The same name as the original would invite overwriting it.
	const stem = first.toLowerCase() === original.toLowerCase() ? `${base}${part}-converted` : `${base}${part}`;
	let name = `${stem}.${extension}`;
	for (let copy = 2; taken.has(name.toLowerCase()); copy++) name = `${stem} (${copy}).${extension}`;
	return name;
}

export function formatBytes(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

/** "62% smaller", "3.4 times larger" or "same size". */
export function describeChange(before: number, after: number): string {
	if (before <= 0 || after === before) return "same size";
	if (after < before) {
		const percent = Math.round((1 - after / before) * 100);
		return percent < 1 ? "about the same size" : `${percent}% smaller`;
	}
	const ratio = after / before;
	if (ratio >= 2) return `${ratio >= 10 ? Math.round(ratio) : ratio.toFixed(1)} times larger`;
	const percent = Math.round((ratio - 1) * 100);
	return percent < 1 ? "about the same size" : `${percent}% larger`;
}

/* ------------------------------------------------------------------ */
/* SVG                                                                 */
/* ------------------------------------------------------------------ */

export interface SvgBox {
	width: number;
	height: number;
	/** False when the file states neither a size nor a viewBox. */
	stated: boolean;
}

const UNIT_PX: Record<string, number> = { "": 1, px: 1, pt: 96 / 72, pc: 16, in: 96, cm: 96 / 2.54, mm: 96 / 25.4, q: 96 / 101.6 };

function svgLength(text: string | null): number | null {
	const match = /^\s*\+?(\d*\.?\d+(?:e[+-]?\d+)?)\s*(px|pt|pc|in|cm|mm|q)?\s*$/i.exec(text ?? "");
	if (!match) return null;
	const value = Number(match[1]) * UNIT_PX[(match[2] ?? "").toLowerCase()];
	return value > 0 ? value : null;
}

/** The four numbers of a viewBox, or null when it is missing or unusable. */
export function svgViewBox(text: string | null): [number, number, number, number] | null {
	const numbers = (text ?? "").trim().split(/[\s,]+/).map(Number);
	if (numbers.length !== 4 || numbers.some((n) => !Number.isFinite(n)) || numbers[2] <= 0 || numbers[3] <= 0) return null;
	return numbers as [number, number, number, number];
}

/**
 * The size an SVG asks for, in CSS pixels. Percentages and missing sides are
 * taken from the viewBox; browsers draw a file with neither at 300 × 150.
 */
export function svgSize(width: string | null, height: string | null, viewBox: string | null): SvgBox {
	const w = svgLength(width);
	const h = svgLength(height);
	const box = svgViewBox(viewBox);
	if (w && h) return { width: w, height: h, stated: true };
	if (box) {
		const [, , boxWidth, boxHeight] = box;
		if (w) return { width: w, height: (w * boxHeight) / boxWidth, stated: true };
		if (h) return { width: (h * boxWidth) / boxHeight, height: h, stated: true };
		return { width: boxWidth, height: boxHeight, stated: true };
	}
	return { width: w ?? 300, height: h ?? 150, stated: false };
}

/** Adds the namespace lines that hand-copied SVG code often lacks; without them a browser shows nothing. */
export function repairSvgSource(source: string): string {
	return source.replace(/<svg\b[^>]*>/i, (tag) => {
		let extra = "";
		if (!/\sxmlns\s*=/.test(tag)) extra += ' xmlns="http://www.w3.org/2000/svg"';
		if (!/\sxmlns:xlink\s*=/.test(tag) && /\sxlink:/.test(source)) extra += ' xmlns:xlink="http://www.w3.org/1999/xlink"';
		return extra ? tag.replace(/^<svg/i, (open) => open + extra) : tag;
	});
}

/* ------------------------------------------------------------------ */
/* EXIF                                                                */
/* ------------------------------------------------------------------ */

const isTiffHeader = (bytes: Uint8Array, at: number) => {
	const head = ascii(bytes, at, 4);
	return head === "II*\0" || head === "MM\0*";
};

function jpegExif(bytes: Uint8Array): Uint8Array | null {
	const view = viewOf(bytes);
	for (let at = 2; at + 4 <= bytes.length && bytes[at] === 0xff; ) {
		const marker = bytes[at + 1];
		if (marker === 0xda || marker === 0xd9) return null;
		const end = at + 2 + view.getUint16(at + 2);
		if (marker === 0xe1 && ascii(bytes, at + 4, 6) === "Exif\0\0" && end <= bytes.length) return bytes.slice(at + 10, end);
		at = end;
	}
	return null;
}

/** The EXIF item of a HEIC or AVIF file: `iinf` names it, `iloc` says where its bytes are. */
function heifExif(bytes: Uint8Array): Uint8Array | null {
	const view = viewOf(bytes);
	const boxes = function* (start: number, end: number): Generator<{ type: string; body: number; end: number }> {
		for (let at = start; at + 8 <= end; ) {
			let size = view.getUint32(at);
			let header = 8;
			if (size === 1 && at + 16 <= end) {
				size = view.getUint32(at + 8) * 2 ** 32 + view.getUint32(at + 12);
				header = 16;
			} else if (size === 0) size = end - at;
			if (size < header || at + size > end) return;
			yield { type: ascii(bytes, at + 4, 4), body: at + header, end: at + size };
			at += size;
		}
	};
	const sized = (at: number, width: number) =>
		width === 0 ? 0 : width === 2 ? view.getUint16(at) : width === 4 ? view.getUint32(at) : view.getUint32(at) * 2 ** 32 + view.getUint32(at + 4);

	const meta = [...boxes(0, bytes.length)].find((box) => box.type === "meta");
	if (!meta) return null;
	const inside = [...boxes(meta.body + 4, meta.end)];
	const iinf = inside.find((box) => box.type === "iinf");
	const iloc = inside.find((box) => box.type === "iloc");
	if (!iinf || !iloc) return null;

	let exifId = -1;
	for (const entry of boxes(iinf.body + (bytes[iinf.body] === 0 ? 6 : 8), iinf.end)) {
		if (entry.type !== "infe") continue;
		const version = bytes[entry.body];
		if (version < 2) continue;
		const idBytes = version === 2 ? 2 : 4;
		if (ascii(bytes, entry.body + 4 + idBytes + 2, 4) === "Exif") exifId = sized(entry.body + 4, idBytes);
	}
	if (exifId < 0) return null;

	const version = bytes[iloc.body];
	let at = iloc.body + 4;
	const [offsetSize, lengthSize, baseSize, indexSize] = [bytes[at] >> 4, bytes[at] & 15, bytes[at + 1] >> 4, version > 0 ? bytes[at + 1] & 15 : 0];
	at += 2;
	const count = sized(at, version < 2 ? 2 : 4);
	at += version < 2 ? 2 : 4;
	for (let item = 0; item < count && at < iloc.end; item++) {
		const id = sized(at, version < 2 ? 2 : 4);
		at += version < 2 ? 2 : 4;
		const method = version > 0 ? view.getUint16(at) & 15 : 0;
		if (version > 0) at += 2;
		at += 2;
		const base = sized(at, baseSize);
		at += baseSize;
		const extents = view.getUint16(at);
		at += 2;
		for (let extent = 0; extent < extents; extent++) {
			at += indexSize;
			const start = base + sized(at, offsetSize);
			at += offsetSize;
			const length = sized(at, lengthSize);
			at += lengthSize;
			if (id !== exifId || method !== 0 || extents !== 1 || start + length > bytes.length || length < 12) continue;
			const tiff = start + 4 + view.getUint32(start);
			return tiff + 8 < start + length && isTiffHeader(bytes, tiff) ? bytes.slice(tiff, start + length) : null;
		}
	}
	return null;
}

/** The EXIF block (date, camera, lens, place) of a photo as TIFF bytes, or null. */
export function readExif(bytes: Uint8Array, kind: SourceKind): Uint8Array | null {
	try {
		const exif = kind === "jpeg" ? jpegExif(bytes) : kind === "heic" || kind === "avif" ? heifExif(bytes) : null;
		return exif && isTiffHeader(exif, 0) ? exif : null;
	} catch {
		return null; // a damaged block is not worth losing the picture for
	}
}

/**
 * Puts an EXIF block into a JPG that has none, straight after its first bytes.
 * The orientation is set to "upright", because the new pixels are already
 * turned. Returns the JPG unchanged when the block is too long for one segment.
 */
export function insertExif(jpeg: Uint8Array, exif: Uint8Array): Uint8Array {
	const length = exif.length + 8;
	if (length > 0xffff || jpeg[0] !== 0xff || jpeg[1] !== 0xd8) return jpeg;
	const block = exif.slice();
	const view = viewOf(block);
	const little = block[0] === 0x49;
	const ifd = view.getUint32(4, little);
	if (ifd + 2 <= block.length) {
		const entries = view.getUint16(ifd, little);
		for (let i = 0; i < entries && ifd + 14 + i * 12 <= block.length; i++) {
			const entry = ifd + 2 + i * 12;
			if (view.getUint16(entry, little) === 0x0112) view.setUint16(entry + 8, 1, little);
		}
	}
	const out = new Uint8Array(jpeg.length + length + 2);
	out.set(jpeg.subarray(0, 2));
	out.set([0xff, 0xe1, length >> 8, length & 255, 0x45, 0x78, 0x69, 0x66, 0, 0], 2);
	out.set(block, 12);
	out.set(jpeg.subarray(2), 12 + block.length);
	return out;
}

/** True when a HEIC file ends before its last box does: a copy that was cut short. */
export function isCutShort(bytes: Uint8Array): boolean {
	const view = viewOf(bytes);
	for (let at = 0; at + 8 <= bytes.length; ) {
		let size = view.getUint32(at);
		if (size === 1 && at + 16 <= bytes.length) size = view.getUint32(at + 8) * 2 ** 32 + view.getUint32(at + 12);
		else if (size === 0) return false;
		if (size < 8) return false;
		if (at + size > bytes.length) return true;
		at += size;
	}
	return false;
}

/* ------------------------------------------------------------------ */
/* What each converter page starts with                                */
/* ------------------------------------------------------------------ */

export interface ConvertPreset {
	/** The format the page is about, or null for "any picture". */
	from: SourceKind | null;
	to: OutputFormat;
	accept: string;
	title: string;
	subtitle: string;
}

const ANY = "image/*,.svg,.svgz,.heic,.heif,.tif,.tiff,.avif,.jxl,.qoi,.ico,.jfif";

export const CONVERT_PRESETS = {
	"svg-to-png-converter": {
		from: "svg",
		to: "png",
		accept: ".svg,.svgz,image/svg+xml",
		title: "Choose SVG files",
		subtitle: "Drawn fresh at the size you pick, with a transparent background",
	},
	"webp-to-png-converter": {
		from: "webp",
		to: "png",
		accept: ".webp,image/webp",
		title: "Choose WebP files",
		subtitle: "Transparency is kept. Animated files give their first frame.",
	},
	"jpg-to-png-converter": {
		from: "jpeg",
		to: "png",
		accept: ".jpg,.jpeg,.jfif,.jpe,image/jpeg",
		title: "Choose JPG files",
		subtitle: "JPG, JPEG and JFIF, one or many",
	},
	"png-to-jpg-converter": {
		from: "png",
		to: "jpeg",
		accept: ".png,image/png",
		title: "Choose PNG files",
		subtitle: "You pick the color that replaces transparent areas",
	},
	"webp-to-jpg-converter": {
		from: "webp",
		to: "jpeg",
		accept: ".webp,image/webp",
		title: "Choose WebP files",
		subtitle: "Pictures saved from web pages become normal JPG photos",
	},
	"jpg-converter": {
		from: null,
		to: "jpeg",
		accept: ANY,
		title: "Choose pictures to turn into JPG",
		subtitle: "PNG, WebP, HEIC, AVIF, TIFF, SVG, GIF, BMP or JFIF",
	},
	"jpg-to-webp-converter": {
		from: "jpeg",
		to: "webp",
		accept: ".jpg,.jpeg,.jfif,.jpe,image/jpeg",
		title: "Choose JPG photos",
		subtitle: "Each result shows how much smaller, or larger, it became",
	},
	"png-to-webp-converter": {
		from: "png",
		to: "webp",
		accept: ".png,image/png",
		title: "Choose PNG files",
		subtitle: "Transparency is kept",
	},
	"avif-to-jpg": {
		from: "avif",
		to: "jpeg",
		accept: ".avif,.avifs,image/avif",
		title: "Choose AVIF files",
		subtitle: "One or many, saved as JPG",
	},
	"avif-to-png": {
		from: "avif",
		to: "png",
		accept: ".avif,.avifs,image/avif",
		title: "Choose AVIF files",
		subtitle: "One or many, saved as PNG with transparency",
	},
	"bmp-to-png": {
		from: "bmp",
		to: "png",
		accept: ".bmp,.dib,image/bmp,image/x-ms-bmp",
		title: "Choose BMP files",
		subtitle: "Same pixels in a much smaller file",
	},
	"gif-to-png": {
		from: "gif",
		to: "png",
		accept: ".gif,image/gif",
		title: "Choose GIF files",
		subtitle: "The first frame, or every frame as its own PNG",
	},
	"image-converter": {
		from: null,
		to: "jpeg",
		accept: ANY,
		title: "Choose pictures",
		subtitle: "JPG, PNG, WebP, HEIC, AVIF, TIFF, SVG, GIF, BMP, ICO, JPEG XL or QOI",
	},
	"heic-converter": {
		from: "heic",
		to: "jpeg",
		accept: ".heic,.heif,.hif,.heics,.heifs,image/heic,image/heif",
		title: "Choose HEIC photos",
		subtitle: "Photos from an iPhone, iPad, Samsung or Nokia, one or many",
	},
	"tiff-converter": {
		from: "tiff",
		to: "jpeg",
		accept: ".tif,.tiff,image/tiff",
		title: "Choose TIFF files",
		subtitle: "Every page becomes its own picture",
	},
} as const satisfies Record<string, ConvertPreset>;

export type ConvertPresetId = keyof typeof CONVERT_PRESETS;

/** The preset of a page, or one for any picture when only the target format is known. */
export function presetFor(id: string | undefined, format: string | undefined): ConvertPreset {
	if (id && id in CONVERT_PRESETS) return CONVERT_PRESETS[id as ConvertPresetId];
	const to = format === "jpg" ? "jpeg" : format;
	return { ...CONVERT_PRESETS["image-converter"], to: to === "png" || to === "webp" || to === "bmp" ? to : "jpeg" };
}
