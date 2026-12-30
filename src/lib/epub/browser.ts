/** Browser parts of the EPUB converter: DOMParser, pictures and font files. */
import type { PreparedImage, ReadNear, Tools } from "./convert";
import type { FontFiles } from "./fonts";
import { type IndicFonts, type Shaper, indicScripts } from "./indic";
import { readPlainPng } from "./png";

/** Larger pictures are scaled down; no page needs more pixels than this. */
const MAX_SIDE = 2400;
/** Transparent PNG files up to this size keep their transparency; larger ones are flattened, which is far quicker. */
const MAX_ALPHA_PIXELS = 300_000;

let fonts: Promise<FontFiles> | null = null;

async function fetchFont(url: string): Promise<Uint8Array> {
	const response = await fetch(url);
	if (!response.ok) throw new Error(`Font request failed: ${response.status}`);
	return new Uint8Array(await response.arrayBuffer());
}

/** Liberation Sans ships with pdfjs-dist; scripts/copy-vendor-assets.mjs copies the files into /vendor/fonts. */
export function loadFonts(): Promise<FontFiles> {
	fonts ??= Promise.all([
		fetchFont("/vendor/fonts/LiberationSans-Regular.ttf"),
		fetchFont("/vendor/fonts/LiberationSans-Bold.ttf"),
		fetchFont("/vendor/fonts/LiberationSans-Italic.ttf"),
		fetchFont("/vendor/fonts/LiberationSans-BoldItalic.ttf"),
	])
		.then(([regular, bold, italic, boldItalic]) => ({ regular, bold, italic, boldItalic }))
		.catch((error) => {
			fonts = null;
			throw error;
		});
	return fonts;
}

let shaper: Promise<Shaper> | null = null;
const indicFiles = new Map<string, Promise<{ regular: Uint8Array; bold: Uint8Array }>>();

/** HarfBuzz and the Noto Sans fonts of the scripts in the text, 0.6 to 1 MB together. Nobody else downloads them. */
export async function loadIndic(scripts: string[]): Promise<IndicFonts> {
	const url = "/vendor/harfbuzz/index.mjs";
	shaper ??= (import(/* webpackIgnore: true */ /* turbopackIgnore: true */ url) as Promise<Shaper>).catch((error) => {
		shaper = null;
		throw error;
	});
	for (const script of scripts) {
		if (indicFiles.has(script)) continue;
		const files = Promise.all([fetchFont(`/vendor/fonts/NotoSans${script}-Regular.ttf`), fetchFont(`/vendor/fonts/NotoSans${script}-Bold.ttf`)]).then(([regular, bold]) => ({ regular, bold }));
		files.catch(() => indicFiles.delete(script));
		indicFiles.set(script, files);
	}
	const [loaded, ...files] = await Promise.all([shaper, ...scripts.map((script) => indicFiles.get(script))]);
	return { shaper: loaded, files: new Map(scripts.map((script, i) => [script, files[i]])) };
}

/** The fonts for these texts: Liberation Sans, and Noto Sans for the Indian scripts that occur in them. */
export async function loadFontsFor(texts: Iterable<string>): Promise<FontFiles> {
	const letters = new Set<number>();
	for (const text of texts) for (const run of text.match(/[\u0900-\u0d7f]+/g) ?? []) for (const letter of run) letters.add(letter.codePointAt(0) as number);
	const scripts = indicScripts(letters);
	// Without the extra fonts the words are drawn as pictures, which is better than no file.
	const [files, indic] = await Promise.all([loadFonts(), scripts.length > 0 ? loadIndic(scripts).catch(() => undefined) : undefined]);
	return indic ? { ...files, indic } : files;
}

function isJpeg(b: Uint8Array): boolean {
	return b[0] === 0xff && b[1] === 0xd8;
}

function isPng(b: Uint8Array): boolean {
	return b.length > 24 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
}

async function canvasBytes(canvas: HTMLCanvasElement): Promise<Uint8Array | null> {
	const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
	canvas.width = 0;
	canvas.height = 0;
	return blob ? new Uint8Array(await blob.arrayBuffer()) : null;
}

async function drawPicture(blob: Blob, width?: number, height?: number): Promise<{ canvas: HTMLCanvasElement; natural: number } | null> {
	const url = URL.createObjectURL(blob);
	try {
		// Inside an <img>, SVG files cannot run scripts or load other files.
		const image = new Image();
		image.src = url;
		await image.decode();
		const w = width ?? image.naturalWidth;
		const h = height ?? image.naturalHeight;
		if (!w || !h) return null;
		const scale = width ? 1 : Math.min(1, MAX_SIDE / Math.max(w, h));
		const canvas = document.createElement("canvas");
		canvas.width = Math.max(1, Math.round(w * scale));
		canvas.height = Math.max(1, Math.round(h * scale));
		// An opaque canvas saves as plain RGB, which can go into the PDF without decoding.
		const context = canvas.getContext("2d", { alpha: false });
		if (!context) return null;
		context.fillStyle = "#ffffff";
		context.fillRect(0, 0, canvas.width, canvas.height);
		context.imageSmoothingQuality = "high";
		context.drawImage(image, 0, 0, canvas.width, canvas.height);
		return { canvas, natural: w };
	} catch {
		return null;
	} finally {
		URL.revokeObjectURL(url);
	}
}

/** Size of an SVG in CSS pixels, from width and height or from the viewBox. */
function svgSize(root: Element): { width: number; height: number } {
	const box = (root.getAttribute("viewBox") ?? "").split(/[\s,]+/).map(Number);
	const length = (name: string) => {
		const value = root.getAttribute(name) ?? "";
		return /^[\d.]+(px)?$/.test(value.trim()) ? Number.parseFloat(value) : 0;
	};
	let width = length("width");
	let height = length("height");
	const ratio = box[2] > 0 && box[3] > 0 ? box[2] / box[3] : 0;
	if (!width && !height) {
		width = box[2] > 0 ? box[2] : 300;
		height = box[3] > 0 ? box[3] : 150;
	} else if (!width) width = ratio ? height * ratio : height;
	else if (!height) height = ratio ? width / ratio : width;
	return { width, height };
}

const XLINK = "http://www.w3.org/1999/xlink";
/** Pictures placed inside one SVG may add up to this much. */
const MAX_NESTED_BYTES = 60_000_000;

function dataUrl(bytes: Uint8Array): Promise<string | null> {
	// The browser recognises GIF and WebP by content, so an exact type is not needed for them.
	const type = isJpeg(bytes) ? "image/jpeg" : isPng(bytes) ? "image/png" : bytes[0] === 0x47 ? "image/gif" : "image/webp";
	return new Promise((resolve) => {
		const reader = new FileReader();
		reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : null);
		reader.onerror = () => resolve(null);
		reader.readAsDataURL(new Blob([bytes as Uint8Array<ArrayBuffer>], { type }));
	});
}

/**
 * An SVG shown as a picture cannot load other files, so the bitmaps it points
 * to are taken from the book and written into it. Links that lead outside the
 * book are removed. Returns false when nothing visible is left.
 */
async function inlinePictures(root: Element, readNear: ReadNear): Promise<boolean> {
	const known = new Map<string, string | null>();
	let total = 0;
	let lost = false;
	for (const image of [...root.getElementsByTagNameNS("*", "image")]) {
		const href = image.getAttribute("href") || image.getAttributeNS(XLINK, "href") || "";
		if (href.startsWith("data:")) continue;
		if (!known.has(href)) {
			const bytes = href ? await readNear(href) : null;
			known.set(href, bytes && bytes.length > 0 ? await dataUrl(bytes) : null);
		}
		const url = known.get(href);
		total += url?.length ?? 0;
		if (url && total <= MAX_NESTED_BYTES) {
			image.removeAttributeNS(XLINK, "href");
			image.setAttribute("href", url);
		} else {
			image.remove();
			lost = true;
		}
	}
	return !lost || root.querySelector("image, path, rect, circle, ellipse, line, polyline, polygon, text, use") !== null;
}

async function rasterizeSvg(bytes: Uint8Array, readNear: ReadNear): Promise<PreparedImage | null> {
	const doc = new DOMParser().parseFromString(new TextDecoder().decode(bytes), "image/svg+xml");
	const root = doc.documentElement;
	if (root.localName !== "svg" || !(await inlinePictures(root, readNear))) return null;
	const { width, height } = svgSize(root);
	if (!root.getAttribute("viewBox")) root.setAttribute("viewBox", `0 0 ${width} ${height}`);
	const scale = Math.min(3, MAX_SIDE / Math.max(width, height));
	const w = Math.max(1, Math.round(width * scale));
	const h = Math.max(1, Math.round(height * scale));
	root.setAttribute("width", String(w));
	root.setAttribute("height", String(h));
	const drawn = await drawPicture(new Blob([new XMLSerializer().serializeToString(root)], { type: "image/svg+xml" }), w, h);
	const png = drawn && (await canvasBytes(drawn.canvas));
	return png ? { kind: "png", bytes: png, cssWidth: width } : null;
}

export async function prepareImage(bytes: Uint8Array, readNear: ReadNear): Promise<PreparedImage | null> {
	if (isJpeg(bytes)) return { kind: "jpg", bytes };
	if (isPng(bytes)) {
		const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
		const small = view.getUint32(16) * view.getUint32(20) <= MAX_ALPHA_PIXELS;
		if (small || readPlainPng(bytes)) return { kind: "png", bytes };
	}
	const start = new TextDecoder().decode(bytes.subarray(0, 400)).trimStart();
	if (start.startsWith("<")) return rasterizeSvg(bytes, readNear);
	// GIF, WebP, AVIF, BMP and large transparent PNG files go through the browser's own decoder.
	const drawn = await drawPicture(new Blob([bytes as Uint8Array<ArrayBuffer>]));
	const png = drawn && (await canvasBytes(drawn.canvas));
	return png ? { kind: "png", bytes: png, cssWidth: drawn.natural } : null;
}

export function browserTools(): Tools {
	return { parser: new DOMParser(), loadFonts, loadIndic, prepareImage };
}
