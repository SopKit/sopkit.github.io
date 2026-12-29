/**
 * @file src/lib/image/convert-browser.ts
 * @description Browser half of the image format converters: decodes a file,
 * draws it at the wanted size and writes PNG, JPG, WebP or BMP. Decoders for
 * HEIC, TIFF, JPEG XL and QOI are loaded on first use. Client-only; the pure
 * logic is in ./convert-formats.
 */

import { readHeifInfo } from "@/lib/pdf/heic-to-pdf";
import {
	countGifFrames,
	formatBytes,
	identify,
	insertExif,
	isCutShort,
	isLosslessWebp,
	MAX_PIXELS,
	type OutputFormat,
	outputSize,
	parsePages,
	pngDepth,
	readExif,
	repairSvgSource,
	type Size,
	type Sizing,
	type SourceKind,
	svgSize,
	svgViewBox,
	withArticle,
} from "./convert-formats";

export interface ConvertSettings {
	to: OutputFormat;
	/** 1 to 100, for JPG and WebP. */
	quality: number;
	/** Fills see-through areas in JPG and BMP, which have none. */
	background: string;
	sizing: Sizing;
	/** Hand over files that are already JPG as they are, instead of compressing them again. */
	keepJpeg: boolean;
	/** Copy the EXIF block (date, camera, place) into a new JPG. */
	keepExif: boolean;
	/** TIFF pages, as in "1, 3-5"; empty for all. */
	pages: string;
	/** GIF: every frame instead of the first. */
	allFrames: boolean;
}

export interface Converted extends Size {
	blob: Blob;
	thumbnail: Blob;
	/** Added to the file name when one file gives several pictures: "-page-2". */
	part: string;
	source: Size;
	notes: string[];
}

export interface ConvertedFile {
	kind: SourceKind;
	pictures: Converted[];
}

interface Picture extends Size {
	part: string;
	draw: (ctx: CanvasRenderingContext2D, size: Size) => void | Promise<void>;
	/** The pixels are Display P3 numbers that the decoder labelled as sRGB. */
	isDisplayP3?: boolean;
	notes?: string[];
}

const MIME: Record<OutputFormat, string> = { png: "image/png", jpeg: "image/jpeg", webp: "image/webp", bmp: "image/bmp" };
const MAX_FILE_BYTES = 256 * 1024 * 1024;
const MAX_GIF_FRAMES = 500;
/** WebP stores each side in 14 bits. */
const MAX_WEBP_SIDE = 16_383;
const THUMBNAIL_SIDE = 160;
const MAY_BE_SEE_THROUGH = new Set<SourceKind>(["png", "webp", "gif", "avif", "svg", "ico", "tiff", "heic", "jxl", "qoi", "bmp"]);

const damaged = (kind: SourceKind) =>
	new Error(`This looks like ${withArticle(kind)} file, but its data is damaged or uses a variant this browser cannot open.`);

function makeCanvas({ width, height }: Size): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		// A canvas over the browser's limit stays empty without raising an error, so draw one pixel and look.
		ctx.fillRect(0, 0, 1, 1);
		if (ctx.getImageData(0, 0, 1, 1).data[3] === 255) {
			ctx.clearRect(0, 0, 1, 1);
			ctx.imageSmoothingQuality = "high";
			return { canvas, ctx };
		}
	}
	freeCanvas(canvas);
	throw new Error(
		`${width.toLocaleString("en-US")} × ${height.toLocaleString("en-US")} pixels is more than this browser can draw. Phones and tablets stop sooner than computers. Choose a smaller size or use a computer.`,
	);
}

/** Gives the memory back now instead of at the next garbage collection, which phones need. */
function freeCanvas(canvas: HTMLCanvasElement): void {
	canvas.width = 0;
	canvas.height = 0;
}

const toBlob = (canvas: HTMLCanvasElement, mime: string, quality?: number) =>
	new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, quality));

/** Loads through an <img>, which turns photos upright by their EXIF orientation. */
async function loadImage(blob: Blob): Promise<{ image: HTMLImageElement; release: () => void }> {
	const url = URL.createObjectURL(blob);
	const image = new Image();
	const release = () => {
		image.removeAttribute("src");
		URL.revokeObjectURL(url);
	};
	try {
		image.src = url;
		await image.decode();
		if (!image.naturalWidth || !image.naturalHeight) throw new Error("no size");
		return { image, release };
	} catch (error) {
		release();
		throw error;
	}
}

/** Relabels Display P3 numbers strip by strip and lets the canvas convert them to sRGB. */
function convertDisplayP3(ctx: CanvasRenderingContext2D, { width, height }: Size): void {
	const rows = 256;
	for (let y = 0; y < height; y += rows) {
		const h = Math.min(rows, height - y);
		const strip = ctx.getImageData(0, y, width, h);
		ctx.putImageData(new ImageData(strip.data, width, h, { colorSpace: "display-p3" }), 0, y);
	}
}

/** Looks for see-through pixels on a small copy, which is quick even for a large picture. */
function isSeeThrough(canvas: HTMLCanvasElement): boolean {
	const scale = Math.min(1, 256 / Math.max(canvas.width, canvas.height));
	const size = { width: Math.max(1, Math.round(canvas.width * scale)), height: Math.max(1, Math.round(canvas.height * scale)) };
	const { canvas: small, ctx } = makeCanvas(size);
	ctx.drawImage(canvas, 0, 0, size.width, size.height);
	const { data } = ctx.getImageData(0, 0, size.width, size.height);
	freeCanvas(small);
	for (let i = 3; i < data.length; i += 4) if (data[i] < 250) return true;
	return false;
}

/* ------------------------------ Decoders ------------------------------ */

async function gunzip(bytes: Uint8Array): Promise<Uint8Array> {
	const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream("gzip"));
	return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function openSvg(bytes: Uint8Array): Promise<Picture> {
	const raw = bytes[0] === 0x1f && bytes[1] === 0x8b ? await gunzip(bytes) : bytes;
	const encoding = raw[0] === 0xff && raw[1] === 0xfe ? "utf-16le" : raw[0] === 0xfe && raw[1] === 0xff ? "utf-16be" : "utf-8";
	const source = repairSvgSource(new TextDecoder(encoding).decode(raw)).replace(/^(<\?xml[^>]*encoding=)(["'])[^"']*\2/i, '$1"UTF-8"');
	// Parsed as data only: nothing from the file is added to this page, so no script in it can run.
	const parsed = new DOMParser().parseFromString(source.trimStart(), "image/svg+xml");
	const root = parsed.documentElement;
	if (parsed.querySelector("parsererror") || root.localName !== "svg") {
		throw new Error("This SVG has a mistake in its code, for example a tag that is never closed, so no browser can draw it. Export it again from the drawing program.");
	}
	const size = svgSize(root.getAttribute("width"), root.getAttribute("height"), root.getAttribute("viewBox"));
	if (!svgViewBox(root.getAttribute("viewBox"))) root.setAttribute("viewBox", `0 0 ${size.width} ${size.height}`);
	const notes: string[] = [];
	if (!size.stated) notes.push("The file states no size, so it was drawn on 300 × 150. Parts may be cut off.");
	if (/<(?:image|use)\b[^>]*href\s*=\s*["']\s*(?:https?:)?\/\//i.test(source)) notes.push("Pictures linked from a website are missing. Only embedded ones are drawn.");
	if (/@font-face|@import/i.test(source) && !/url\(\s*["']?data:/i.test(source)) notes.push("Web fonts are not loaded. Text uses a font from this device.");
	return {
		width: Math.max(1, Math.round(size.width)),
		height: Math.max(1, Math.round(size.height)),
		part: "",
		notes,
		async draw(ctx, target) {
			root.setAttribute("width", String(target.width));
			root.setAttribute("height", String(target.height));
			const markup = new XMLSerializer().serializeToString(parsed);
			let loaded: Awaited<ReturnType<typeof loadImage>>;
			try {
				loaded = await loadImage(new Blob([markup], { type: "image/svg+xml" }));
			} catch {
				throw damaged("svg");
			}
			ctx.drawImage(loaded.image, 0, 0, target.width, target.height);
			loaded.release();
		},
	};
}

const fromPixels = (pixels: ImageData, part: string): Picture => ({
	width: pixels.width,
	height: pixels.height,
	part,
	draw(ctx, target) {
		if (target.width === pixels.width && target.height === pixels.height) {
			ctx.putImageData(pixels, 0, 0);
			return;
		}
		const full = makeCanvas(pixels);
		full.ctx.putImageData(pixels, 0, 0);
		ctx.drawImage(full.canvas, 0, 0, target.width, target.height);
		freeCanvas(full.canvas);
	},
});

type TiffTags = Record<string, number[] | undefined> & { width: number; height: number; data?: Uint8Array };

/** UTIF with the tags of every page of a file. No pixels are read yet. */
async function readTiffTags(data: ArrayBuffer) {
	const module = (await import("utif")) as unknown as { default?: unknown };
	const utif = (module.default ?? module) as {
		decode(data: ArrayBuffer): TiffTags[];
		decodeImage(data: ArrayBuffer, page: TiffTags): void;
		toRGBA8(page: TiffTags): Uint8Array;
	};
	return { utif, tags: utif.decode(data).filter((item) => item.t256 && item.t257) };
}

/** Four-ink pages have no transparency, but UTIF marks the last pixel as see-through. tiff-pages.js does the same for its own strips. */
function fixCmyk(pixels: ImageData, tags: TiffTags | undefined): ImageData {
	if (tags?.t262?.[0] === 5 && tags.t277?.[0] === 4) {
		for (let i = 3; i < pixels.data.length; i += 4) pixels.data[i] = 255;
	}
	return pixels;
}

/**
 * An A4 page scanned at 600 DPI has 35 million pixels, over the limit of the
 * careful reader. UTIF opens it, but gets turned pages, JPEG data and unusual
 * samples wrong, so those stay refused.
 */
async function readLargeTiffPage(data: ArrayBuffer, page: number): Promise<ImageData | null> {
	const { utif, tags } = await readTiffTags(data);
	const entry = tags[page - 1];
	if (!entry) return null;
	const tag = (name: string, fallback: number) => entry[name]?.[0] ?? fallback;
	const pixels = tag("t256", 0) * tag("t257", 0);
	const isPlain =
		tag("t274", 1) === 1 && tag("t284", 1) === 1 && tag("t339", 1) === 1 && [1, 4, 5, 8, 32773, 32946].includes(tag("t259", 1));
	if (!isPlain || pixels > MAX_PIXELS) return null;
	utif.decodeImage(data, entry);
	if (!entry.data) return null;
	return new ImageData(new Uint8ClampedArray(utif.toRGBA8(entry)), entry.width, entry.height);
}

async function* openTiff(file: File, bytes: Uint8Array, pages: string, signal: AbortSignal): AsyncGenerator<Picture> {
	const { openTiffPages } = await import("@/lib/engines/tiff-pages.js");
	const { pageCount, readPages } = await openTiffPages(file, { signal });
	const wanted = parsePages(pages, pageCount);
	if (!wanted) throw new Error(`This TIFF has ${pageCount} ${pageCount === 1 ? "page" : "pages"}, and none of them matches the Pages box.`);
	const data = bytes.buffer as ArrayBuffer;
	const { tags } = await readTiffTags(data).catch(() => ({ tags: [] as TiffTags[] }));
	for (const page of wanted) {
		const part = pageCount > 1 ? `-page-${page}` : "";
		try {
			// One page per call: the reader's limit on total pixels then applies to each page, not to the whole file.
			for await (const { imageData } of readPages([page])) yield fromPixels(imageData, part);
		} catch (error) {
			const large = /32 million/.test(String((error as Error)?.message)) ? await readLargeTiffPage(data, page) : null;
			if (!large) {
				const reason = String((error as Error)?.message ?? error);
				throw new Error(/unsupported/i.test(reason) ? `${reason} Save the TIFF again with LZW or no compression and 8 bits per color.` : reason);
			}
			yield fromPixels(fixCmyk(large, tags[page - 1]), part);
		}
	}
}

async function* openGifFrames(bytes: Uint8Array): AsyncGenerator<Picture> {
	const { parseGIF, decompressFrame } = await import("gifuct-js");
	const gif = parseGIF(bytes.slice().buffer as ArrayBuffer);
	const frames = gif.frames.filter((frame) => "image" in frame && frame.image);
	if (frames.length > MAX_GIF_FRAMES) throw new Error(`This GIF has ${frames.length} frames. The limit is ${MAX_GIF_FRAMES}.`);
	const board = makeCanvas({ width: gif.lsd.width, height: gif.lsd.height });
	const digits = String(frames.length).length;
	try {
		for (const [index, raw] of frames.entries()) {
			const frame = decompressFrame(raw as never, gif.gct, true);
			if (!frame) continue;
			const { dims, patch, disposalType } = frame;
			const before = disposalType === 3 ? board.ctx.getImageData(0, 0, board.canvas.width, board.canvas.height) : null;
			const tile = makeCanvas(dims);
			tile.ctx.putImageData(new ImageData(new Uint8ClampedArray(patch), dims.width, dims.height), 0, 0);
			board.ctx.drawImage(tile.canvas, dims.left, dims.top);
			freeCanvas(tile.canvas);
			yield {
				width: board.canvas.width,
				height: board.canvas.height,
				part: `-frame-${String(index + 1).padStart(digits, "0")}`,
				draw: (ctx, target) => ctx.drawImage(board.canvas, 0, 0, target.width, target.height),
			};
			if (disposalType === 2) board.ctx.clearRect(dims.left, dims.top, dims.width, dims.height);
			if (before) board.ctx.putImageData(before, 0, 0);
		}
	} finally {
		freeCanvas(board.canvas);
	}
}

const fromBitmap = (bitmap: ImageBitmap, isDisplayP3 = false): Picture => ({
	width: bitmap.width,
	height: bitmap.height,
	part: "",
	isDisplayP3,
	draw: (ctx, target) => ctx.drawImage(bitmap, 0, 0, target.width, target.height),
});

/* ------------------------------ Converter ------------------------------ */

/** Keeps the last HEIC photo decoded, so that moving the quality slider does not decode it again. */
export class ImageConverter {
	private heic: { file: File; bitmap: ImageBitmap; isDisplayP3: boolean } | null = null;

	dispose(): void {
		this.heic?.bitmap.close();
		this.heic = null;
	}

	private async openHeic(file: File, bytes: Uint8Array): Promise<Picture> {
		if (this.heic?.file === file) return fromBitmap(this.heic.bitmap, this.heic.isDisplayP3);
		if (isCutShort(bytes)) throw new Error("The file is incomplete, so part of the photo is missing. Copy or download it again.");
		const info = readHeifInfo(bytes);
		if (info.width * info.height > MAX_PIXELS) {
			throw new Error(`This photo has ${Math.round((info.width * info.height) / 1e6)} megapixels. The limit is ${MAX_PIXELS / 1e6}.`);
		}
		let bitmap: ImageBitmap;
		try {
			const { heicTo } = await import("heic-to/csp");
			bitmap = await heicTo({ blob: file, type: "bitmap" });
		} catch (error) {
			if (/chunk|module|import|fetch/i.test(String((error as Error)?.message ?? ""))) {
				throw new Error("The HEIC decoder could not be loaded. Check your connection and add the photo again.");
			}
			throw damaged("heic");
		}
		this.dispose();
		this.heic = { file, bitmap, isDisplayP3: info.displayP3 };
		return fromBitmap(bitmap, info.displayP3);
	}

	private async *open(file: File, bytes: Uint8Array, kind: SourceKind, settings: ConvertSettings, signal: AbortSignal): AsyncGenerator<Picture> {
		if (kind === "svg") {
			yield await openSvg(bytes);
			return;
		}
		if (kind === "tiff") {
			yield* openTiff(file, bytes, settings.pages, signal);
			return;
		}
		if (kind === "gif" && settings.allFrames && countGifFrames(bytes) > 1) {
			yield* openGifFrames(bytes);
			return;
		}
		if (kind === "jxl" || kind === "qoi") {
			const { tryDecodeAdvancedRaster } = await import("@/lib/engines/raster-codecs.js");
			const named = new File([bytes as BlobPart], `picture.${kind}`);
			const bitmap = (await tryDecodeAdvancedRaster(named)) as ImageBitmap;
			yield fromBitmap(bitmap);
			bitmap.close();
			return;
		}
		if (kind === "heic" && this.heic?.file === file) {
			yield fromBitmap(this.heic.bitmap, this.heic.isDisplayP3);
			return;
		}
		// The type of the file decides, not its name: a wrong ending gives a wrong MIME type.
		const typed = new Blob([bytes as BlobPart], { type: kind === "bmp" ? "image/bmp" : kind === "ico" ? "image/x-icon" : `image/${kind}` });
		let loaded: Awaited<ReturnType<typeof loadImage>> | null = null;
		try {
			loaded = await loadImage(typed);
		} catch {
			if (kind !== "heic") throw damaged(kind);
		}
		if (!loaded) {
			yield await this.openHeic(file, bytes);
			return;
		}
		const { image, release } = loaded;
		try {
			yield {
				width: image.naturalWidth,
				height: image.naturalHeight,
				part: "",
				draw: (ctx, target) => ctx.drawImage(image, 0, 0, target.width, target.height),
			};
		} finally {
			release();
		}
	}

	async convert(file: File, settings: ConvertSettings, signal: AbortSignal): Promise<ConvertedFile> {
		if (file.size > MAX_FILE_BYTES) throw new Error(`This file is ${formatBytes(file.size)}. The limit is ${formatBytes(MAX_FILE_BYTES)}.`);
		let bytes: Uint8Array;
		try {
			bytes = new Uint8Array(await file.arrayBuffer());
		} catch {
			throw new Error("The file could not be read. It may have been moved or changed since you added it.");
		}
		const { kind, problem, animated } = identify(bytes, file.name);
		if (!kind) throw new Error(problem);

		const exif = settings.to === "jpeg" && settings.keepExif ? readExif(bytes, kind) : null;
		const pictures: Converted[] = [];
		for await (const picture of this.open(file, bytes, kind, settings, signal)) {
			signal.throwIfAborted();
			const size = outputSize(picture, settings.sizing);
			const isSameSize = size.width === picture.width && size.height === picture.height;
			const notes = [...(picture.notes ?? [])];
			const { canvas, ctx } = makeCanvas(size);
			try {
				await picture.draw(ctx, size);
				if (picture.isDisplayP3) {
					try {
						convertDisplayP3(ctx, size);
					} catch {
						// Browsers without wide-color ImageData keep the unconverted colors.
					}
				}
				if (kind === "svg" && isSameSize && Math.max(size.width, size.height) <= 128) {
					notes.push(`The drawing itself is only ${size.width} × ${size.height}. Choose a larger size above; the edges stay sharp.`);
				}
				if (animated && !settings.allFrames) notes.push("Animated file: this is its first frame.");
				if (kind === "png" && pngDepth(bytes) === 16) {
					notes.push("The original has 16 bits per color. Browsers save 8.");
				}
				let blob: Blob;
				if (kind === "jpeg" && settings.to === "jpeg" && settings.keepJpeg && isSameSize) {
					blob = new Blob([bytes as BlobPart], { type: MIME.jpeg });
					notes.push("Already a JPG: copied as it is, so no quality is lost.");
				} else {
					if ((settings.to === "jpeg" || settings.to === "bmp") && MAY_BE_SEE_THROUGH.has(kind)) {
						if (isSeeThrough(canvas)) {
							notes.push(`Transparent areas were filled with ${/^#f{6}$/i.test(settings.background) ? "white" : "your color"}.`);
						}
						ctx.globalCompositeOperation = "destination-over";
						ctx.fillStyle = settings.background;
						ctx.fillRect(0, 0, size.width, size.height);
					}
					blob = await this.encode(canvas, ctx, settings);
					if (exif) {
						blob = new Blob([insertExif(new Uint8Array(await blob.arrayBuffer()), exif) as BlobPart], { type: MIME.jpeg });
						notes.push("Date, camera and place were copied from the original.");
					} else if (settings.to === "jpeg" && settings.keepExif && (kind === "heic" || kind === "jpeg")) {
						notes.push("The original holds no date or camera data to copy.");
					}
				}
				if (settings.to === "webp" && isLosslessWebp(new Uint8Array(await blob.arrayBuffer()))) notes.push("Saved as lossless WebP: every pixel is kept.");
				pictures.push({
					...size,
					blob,
					thumbnail: await makeThumbnail(canvas),
					part: picture.part,
					source: { width: picture.width, height: picture.height },
					notes,
				});
			} finally {
				freeCanvas(canvas);
			}
		}
		if (pictures.length === 0) throw damaged(kind);
		return { kind, pictures };
	}

	private async encode(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, { to, quality }: ConvertSettings): Promise<Blob> {
		if (to === "bmp") {
			const { encodeBmp } = await import("@/lib/engines/bmp.js");
			return encodeBmp(ctx.getImageData(0, 0, canvas.width, canvas.height));
		}
		if (to === "webp" && Math.max(canvas.width, canvas.height) > MAX_WEBP_SIDE) {
			throw new Error(`WebP allows at most ${MAX_WEBP_SIDE.toLocaleString("en-US")} pixels per side. Choose a smaller size, or PNG or JPG.`);
		}
		const blob = await toBlob(canvas, MIME[to], to === "png" ? undefined : quality / 100);
		if (!blob) throw new Error("The browser ran out of memory while saving this picture. Close other tabs or choose a smaller size.");
		// A browser that cannot write a format hands back a PNG instead of raising an error.
		if (blob.type !== MIME[to]) throw new Error("This browser cannot write WebP files. Choose PNG or JPG, or open this page in Chrome, Edge or Firefox.");
		return blob;
	}
}

async function makeThumbnail(source: HTMLCanvasElement): Promise<Blob> {
	const scale = Math.min(1, THUMBNAIL_SIDE / Math.max(source.width, source.height));
	const size = { width: Math.max(1, Math.round(source.width * scale)), height: Math.max(1, Math.round(source.height * scale)) };
	const { canvas, ctx } = makeCanvas(size);
	ctx.drawImage(source, 0, 0, size.width, size.height);
	const blob = await toBlob(canvas, MIME.png);
	freeCanvas(canvas);
	return blob ?? new Blob();
}

/** One ZIP with every result. Pictures are compressed already, so they are stored as they are. */
export async function zipResults(files: { name: string; blob: Blob }[]): Promise<Blob> {
	const { default: JSZip } = await import("jszip");
	const zip = new JSZip();
	for (const { name, blob } of files) zip.file(name, blob);
	return zip.generateAsync({ type: "blob", compression: "STORE", mimeType: "application/zip" });
}
