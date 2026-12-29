/**
 * Browser side of the HEIC to PDF tool: decodes one photo at a time and turns
 * it into a JPEG plus a small preview. Heavy code is loaded on first use.
 */
import { MAX_DECODE_PIXELS, SAMPLE_QUALITIES, describeUnknownFile, readHeifInfo, scaledSize, sniffPhoto } from "./heic-to-pdf";

export interface EncodeSettings {
	/** JPEG quality from 0 to 1. */
	quality: number;
	/** Longest side in pixels; 0 keeps the full size. */
	maxSide: number;
}

export interface EncodedPhoto {
	jpeg: Blob;
	/** Size of the JPEG. */
	width: number;
	height: number;
	/** Size of the photo before any scaling. */
	fullWidth: number;
	fullHeight: number;
	thumbnail: Blob;
	/** JPEG bytes per pixel at each of `SAMPLE_QUALITIES`. */
	samples: number[];
	/** Pixel count at which the samples were taken. */
	sampledPixels: number;
	/** True when the browser could not hold the photo at full size. */
	reduced: boolean;
}

interface Decoded {
	source: CanvasImageSource;
	width: number;
	height: number;
	displayP3: boolean;
	release: () => void;
}

/** iOS Safari refuses canvases larger than this many pixels. */
const SAFE_CANVAS_PIXELS = 16_777_216;
const DECODE_TIMEOUT_MS = 180_000;
const THUMBNAIL_SIDE = 320;

export class PhotoError extends Error {}

function abortError(): DOMException {
	return new DOMException("Cancelled", "AbortError");
}

/** Stops waiting when the user cancels or the decoder takes too long. */
function withLimits<T>(work: Promise<T>, signal: AbortSignal, onLate: (value: T) => void): Promise<T> {
	return new Promise((resolve, reject) => {
		let settled = false;
		const finish = (action: () => void) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			signal.removeEventListener("abort", onAbort);
			action();
		};
		const onAbort = () => finish(() => reject(abortError()));
		const timer = setTimeout(
			() => finish(() => reject(new PhotoError("decoding took longer than 3 minutes, so it was stopped"))),
			DECODE_TIMEOUT_MS,
		);
		signal.addEventListener("abort", onAbort);
		if (signal.aborted) onAbort();
		work.then(
			(value) => (settled ? onLate(value) : finish(() => resolve(value))),
			(error) => finish(() => reject(error)),
		);
	});
}

/** The <img> route applies the EXIF orientation, and in Safari it also reads HEIC. */
async function decodeWithImageElement(blob: Blob): Promise<Decoded> {
	const url = URL.createObjectURL(blob);
	const image = new Image();
	try {
		image.src = url;
		await image.decode();
		if (!image.naturalWidth || !image.naturalHeight) throw new Error("no size");
	} catch (error) {
		URL.revokeObjectURL(url);
		throw error;
	}
	return {
		source: image,
		width: image.naturalWidth,
		height: image.naturalHeight,
		displayP3: false,
		release: () => {
			image.removeAttribute("src");
			URL.revokeObjectURL(url);
		},
	};
}

/**
 * Walks the top-level boxes for the `meta` box (size, colour profile) without
 * reading the picture data. A box that ends past the end of the file means the
 * copy was cut short; the decoder would silently fill the gap with green.
 */
async function readMetaBox(file: File): Promise<{ meta: Uint8Array; truncated: boolean }> {
	let meta: Uint8Array = new Uint8Array(0);
	for (let at = 0, boxes = 0; at < file.size && boxes < 64; boxes++) {
		const head = new DataView(await file.slice(at, at + 16).arrayBuffer());
		if (head.byteLength < 8) return { meta, truncated: false };
		let size = head.getUint32(0);
		if (size === 1 && head.byteLength === 16) size = head.getUint32(8) * 2 ** 32 + head.getUint32(12);
		else if (size === 0) size = file.size - at;
		if (size < 8) break;
		if (at + size > file.size) return { meta, truncated: true };
		if (head.getUint32(4) === 0x6d657461) {
			meta = new Uint8Array(await file.slice(at, at + Math.min(size, 8_000_000)).arrayBuffer());
		}
		at += size;
	}
	return { meta, truncated: false };
}

async function decodeHeif(file: File, signal: AbortSignal): Promise<Decoded> {
	const { meta, truncated } = await readMetaBox(file);
	if (truncated) throw new PhotoError("the file is incomplete, so part of the photo is missing; copy or download it again");
	const info = readHeifInfo(meta);
	const pixels = info.width * info.height;
	if (pixels > MAX_DECODE_PIXELS) {
		throw new PhotoError(
			`it is ${Math.round(pixels / 1e6)} megapixels; the limit here is ${MAX_DECODE_PIXELS / 1e6} megapixels`,
		);
	}
	try {
		return await decodeWithImageElement(file);
	} catch {
		if (signal.aborted) throw abortError();
	}
	let bitmap: ImageBitmap;
	try {
		const { heicTo } = await import("heic-to/csp");
		bitmap = await withLimits(heicTo({ blob: file, type: "bitmap" }), signal, (late) => late.close());
	} catch (error) {
		if (signal.aborted) throw abortError();
		if (error instanceof PhotoError) throw error;
		if (/chunk|module|import/i.test(String(error?.message ?? ""))) {
			throw new PhotoError("the HEIC decoder could not be loaded; check your connection and try again");
		}
		throw new PhotoError("the photo data is damaged or uses a HEIF format this decoder cannot read");
	}
	return {
		source: bitmap,
		width: bitmap.width,
		height: bitmap.height,
		displayP3: info.displayP3,
		release: () => bitmap.close(),
	};
}

async function decodePhoto(file: File, signal: AbortSignal): Promise<Decoded> {
	const head = new Uint8Array(await file.slice(0, 64).arrayBuffer());
	const kind = sniffPhoto(head);
	if (kind === "unknown") throw new PhotoError(describeUnknownFile(head, file.name));
	if (kind === "heif") return decodeHeif(file, signal);
	try {
		return await decodeWithImageElement(file);
	} catch {
		throw new PhotoError(`the ${kind === "jpeg" ? "JPG" : "PNG"} data is damaged and the browser cannot open it`);
	}
}

function makeCanvas(width: number, height: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d", { willReadFrequently: false });
	if (!ctx) return null;
	// JPEG has no transparency, so see-through areas become white paper.
	ctx.fillStyle = "#ffffff";
	ctx.fillRect(0, 0, width, height);
	// A canvas over the browser's limit stays empty without raising an error.
	if (ctx.getImageData(width - 1, height - 1, 1, 1).data[3] !== 255) {
		freeCanvas(canvas);
		return null;
	}
	ctx.imageSmoothingQuality = "high";
	return { canvas, ctx };
}

function freeCanvas(canvas: HTMLCanvasElement): void {
	canvas.width = 0;
	canvas.height = 0;
}

function toJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
	return new Promise((resolve, reject) => {
		canvas.toBlob(
			(blob) => (blob ? resolve(blob) : reject(new PhotoError("the browser ran out of memory while saving it"))),
			"image/jpeg",
			quality,
		);
	});
}

/**
 * The JavaScript decoder hands back Display P3 numbers labelled as sRGB, which
 * makes iPhone colours look dull. Relabel them strip by strip and let the
 * canvas convert.
 */
function convertDisplayP3(ctx: CanvasRenderingContext2D, width: number, height: number): void {
	const rows = 256;
	for (let y = 0; y < height; y += rows) {
		const h = Math.min(rows, height - y);
		const strip = ctx.getImageData(0, y, width, h);
		ctx.putImageData(new ImageData(strip.data, width, h, { colorSpace: "display-p3" }), 0, y);
	}
}

/** Encodes nine full-size tiles from across the photo to learn how well it compresses. */
async function sampleCompression(source: HTMLCanvasElement): Promise<number[]> {
	const tile = Math.min(192, Math.floor(source.width / 3), Math.floor(source.height / 3));
	if (tile < 16) return [];
	const made = makeCanvas(tile * 3, tile * 3);
	if (!made) return [];
	for (let i = 0; i < 9; i++) {
		const col = i % 3;
		const row = Math.floor(i / 3);
		const x = Math.round((source.width - tile) * (col / 2));
		const y = Math.round((source.height - tile) * (row / 2));
		made.ctx.drawImage(source, x, y, tile, tile, col * tile, row * tile, tile, tile);
	}
	const samples: number[] = [];
	for (const quality of SAMPLE_QUALITIES) {
		samples.push((await toJpeg(made.canvas, quality)).size / (tile * tile * 9));
	}
	freeCanvas(made.canvas);
	return samples;
}

/** Decodes one photo, applies its orientation and returns it as a JPEG with a preview. */
export async function encodePhoto(file: File, settings: EncodeSettings, signal: AbortSignal): Promise<EncodedPhoto> {
	if (signal.aborted) throw abortError();
	const decoded = await decodePhoto(file, signal);
	let main: ReturnType<typeof makeCanvas> = null;
	try {
		if (signal.aborted) throw abortError();
		const { width: fullWidth, height: fullHeight } = decoded;
		let size = scaledSize(fullWidth, fullHeight, settings.maxSide);
		let reduced = false;
		main = makeCanvas(size.width, size.height);
		if (!main) {
			const scale = Math.sqrt(SAFE_CANVAS_PIXELS / (size.width * size.height));
			if (scale >= 1) throw new PhotoError("the browser ran out of memory; close other tabs and try again");
			size = { width: Math.floor(size.width * scale), height: Math.floor(size.height * scale) };
			reduced = true;
			main = makeCanvas(size.width, size.height);
			if (!main) throw new PhotoError("the browser ran out of memory; close other tabs and try again");
		}
		main.ctx.drawImage(decoded.source, 0, 0, size.width, size.height);
		if (decoded.displayP3) {
			try {
				convertDisplayP3(main.ctx, size.width, size.height);
			} catch {
				// Browsers without wide-colour ImageData keep the unconverted colours.
			}
		}
		decoded.release();

		const jpeg = await toJpeg(main.canvas, settings.quality);
		if (signal.aborted) throw abortError();
		const samples = await sampleCompression(main.canvas);

		const small = scaledSize(size.width, size.height, THUMBNAIL_SIDE);
		const thumb = makeCanvas(small.width, small.height);
		if (!thumb) throw new PhotoError("the browser ran out of memory; close other tabs and try again");
		thumb.ctx.drawImage(main.canvas, 0, 0, small.width, small.height);
		const thumbnail = await toJpeg(thumb.canvas, 0.8);
		freeCanvas(thumb.canvas);
		return {
			jpeg,
			width: size.width,
			height: size.height,
			fullWidth,
			fullHeight,
			thumbnail,
			samples,
			sampledPixels: size.width * size.height,
			reduced,
		};
	} finally {
		decoded.release();
		if (main) freeCanvas(main.canvas);
	}
}

/** Packs one PDF per photo. JPEG data does not shrink further, so files are stored as they are. */
export async function zipPdfs(
	files: { name: string; pdf: Blob }[],
	signal: AbortSignal,
	onProgress: (fraction: number) => void,
): Promise<Blob> {
	const { default: JSZip } = await import("jszip");
	if (signal.aborted) throw abortError();
	const zip = new JSZip();
	for (const file of files) zip.file(file.name, file.pdf);
	return zip.generateAsync({ type: "blob", compression: "STORE", mimeType: "application/zip" }, (meta) => onProgress(meta.percent / 100));
}
