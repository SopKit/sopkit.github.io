/**
 * @file src/lib/exam/pdf-pictures.ts
 * @description Builds PDFs from pictures under a KB limit, and shrinks existing
 * PDFs. Client-only; pdf-lib and pdf.js load when a file is processed.
 */

import type { PDFDocument, PDFName, PDFRawStream, PDFRef } from "pdf-lib";

import { makeSurface } from "../image/print-render";
import { drawSmooth, type OpenedPhoto } from "./exam-canvas";
import type { Rect, Size } from "./frame";
import { findSetting, looksSigned, pixelsFor, type Setting, withoutExif } from "./pdf-plan";

/** One page picture, held as a JPEG so that twenty phone photos do not fill the memory. */
export interface PagePicture extends Size {
	blob: Blob;
}

export type Progress = (text: string) => void;

const canvasJpeg = async (canvas: HTMLCanvasElement, quality: number): Promise<Blob> => {
	const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality / 100));
	if (!blob) throw new Error("This browser ran out of memory for the page pictures. Close other tabs or use fewer pages.");
	return blob;
};

/** A4 at 200 DPI needs 2,339 pixels along the long side; more is never used. */
export const PAGE_PICTURE_SIDE = 2400;

export async function toPagePicture(photo: OpenedPhoto): Promise<PagePicture> {
	const { canvas, ctx } = makeSurface(photo.canvas);
	ctx.fillStyle = "#ffffff";
	ctx.fillRect(0, 0, canvas.width, canvas.height);
	ctx.drawImage(photo.canvas, 0, 0);
	const picture = { width: canvas.width, height: canvas.height, blob: await canvasJpeg(canvas, 95) };
	canvas.width = 0;
	return picture;
}

async function encodeAt(blob: Blob, from: Size, to: Size, quality: number): Promise<Uint8Array> {
	const bitmap = await createImageBitmap(blob);
	try {
		const { canvas, ctx } = makeSurface(to);
		ctx.fillStyle = "#ffffff";
		ctx.fillRect(0, 0, to.width, to.height);
		drawSmooth(ctx, bitmap, { x: 0, y: 0, ...from }, { x: 0, y: 0, ...to });
		const out = new Uint8Array(await (await canvasJpeg(canvas, quality)).arrayBuffer());
		canvas.width = 0;
		return out;
	} finally {
		bitmap.close();
	}
}

export interface PagePlan {
	picture: PagePicture;
	page: Size;
	/** Position on the page in points, y measured from the top. */
	at: Rect;
}

export interface BuiltPdf {
	bytes: Uint8Array;
	/** Null when the limit cannot be met; `bytes` is then the smallest version. */
	setting: Setting | null;
	/** Bytes of filler added to reach the minimum. */
	filler: number;
}

/** Saves, adding an unused block of spaces when the file is below the minimum. */
async function saveWithMinimum(pdf: PDFDocument, minBytes: number): Promise<{ bytes: Uint8Array; filler: number }> {
	const bytes = await pdf.save();
	if (bytes.length >= minBytes) return { bytes, filler: 0 };
	const missing = minBytes - bytes.length;
	pdf.context.register(pdf.context.stream(new Uint8Array(missing).fill(0x20)));
	const padded = await pdf.save();
	return { bytes: padded, filler: padded.length - bytes.length };
}

const PAGE_DPI = [200, 150, 120, 96, 75];

/** Puts each picture on its page, at the best resolution and quality that stay under `maxBytes`. */
export async function buildPicturePdf(plans: PagePlan[], minBytes: number, maxBytes: number | null, progress: Progress): Promise<BuiltPdf> {
	const { PDFDocument } = await import("pdf-lib");
	let latest: { key: string; files: Uint8Array[] } = { key: "", files: [] };
	const encodeAll = async ({ step, quality }: Setting) => {
		const key = `${step}/${quality}`;
		if (latest.key !== key) {
			const files: Uint8Array[] = [];
			for (const [i, { picture, at }] of plans.entries()) {
				progress(`Trying ${step} DPI, page ${i + 1} of ${plans.length}`);
				files.push(await encodeAt(picture.blob, picture, pixelsFor(picture, at, step), quality));
			}
			latest = { key, files };
		}
		return latest.files;
	};
	// Page objects and the file's own tables, measured on pdf-lib output and rounded up.
	const overhead = 1200 + plans.length * 450;
	const setting =
		maxBytes === null
			? { step: 200, quality: 88 }
			: await findSetting(async (s) => (await encodeAll(s)).reduce((sum, file) => sum + file.length, overhead), PAGE_DPI, maxBytes);
	const files = await encodeAll(setting ?? { step: 75, quality: 20 });
	progress("Writing the PDF");
	const pdf = await PDFDocument.create();
	for (const [i, { page, at }] of plans.entries()) {
		const sheet = pdf.addPage([page.width, page.height]);
		sheet.drawImage(await pdf.embedJpg(files[i]), { x: at.x, y: page.height - at.y - at.height, width: at.width, height: at.height });
	}
	return { ...(await saveWithMinimum(pdf, minBytes)), setting };
}

export type ShrinkMethod = "untouched" | "cleaned" | "pictures" | "pages";

export interface ShrunkPdf {
	bytes: Uint8Array;
	method: ShrinkMethod;
	pages: number;
	signed: boolean;
	over: boolean;
	setting: Setting | null;
	filler: number;
}

interface EmbeddedJpeg {
	ref: PDFRef;
	stream: PDFRawStream;
	blob: Blob;
	size: Size;
}

const PICTURE_SIDES = [2000, 1600, 1300, 1050];

/**
 * Brings a PDF under a limit in three steps, stopping at the first that works:
 * repack the file, recompress the JPEG pictures inside it (text stays text),
 * and only then turn whole pages into pictures.
 */
export async function shrinkPdf(
	file: File,
	minBytes: number,
	maxBytes: number,
	{ allowPages, progress }: { allowPages: boolean; progress: Progress },
): Promise<ShrunkPdf> {
	progress("Opening the PDF");
	const original = new Uint8Array(await file.arrayBuffer());
	// Loaded here, because it brings pdf-lib with it.
	const { openPdf } = await import("../pdf/open-pdf");
	const pdf = await openPdf(file);
	const signed = looksSigned(original);
	const pages = pdf.getPageCount();
	const facts = { pages, signed };
	if (original.length <= maxBytes && original.length >= minBytes) {
		return { ...facts, bytes: original, method: "untouched", over: false, setting: null, filler: 0 };
	}

	progress("Repacking the file");
	const lib = await import("pdf-lib");
	const key = lib.PDFName.of;
	// Editing leftovers and page thumbnails that no reader shows.
	for (const page of pdf.getPages()) for (const name of ["PieceInfo", "Thumb"]) page.node.delete(key(name));
	pdf.catalog.delete(key("PieceInfo"));
	const cleaned = await saveWithMinimum(pdf, minBytes);
	if (cleaned.bytes.length <= maxBytes) return { ...facts, ...cleaned, method: "cleaned", over: false, setting: null };

	const jpegs = await embeddedJpegs(pdf, key);
	const fixed = cleaned.bytes.length - jpegs.reduce((sum, { stream }) => sum + stream.contents.length, 0);
	let smallest: ShrunkPdf = { ...facts, ...cleaned, method: "cleaned", over: true, setting: null };
	if (jpegs.length > 0 && fixed < maxBytes) {
		let latest: { key: string; files: Uint8Array[]; sizes: Size[] } = { key: "", files: [], sizes: [] };
		const encodeAll = async ({ step, quality }: Setting) => {
			const name = `${step}/${quality}`;
			if (latest.key === name) return latest;
			const files: Uint8Array[] = [];
			const sizes: Size[] = [];
			for (const [i, { blob, size, stream }] of jpegs.entries()) {
				progress(`Compressing picture ${i + 1} of ${jpegs.length}`);
				const scale = Math.min(1, step / Math.max(size.width, size.height));
				const to = { width: Math.max(1, Math.round(size.width * scale)), height: Math.max(1, Math.round(size.height * scale)) };
				const made = await encodeAt(blob, size, to, quality);
				const keep = made.length >= stream.contents.length;
				files.push(keep ? stream.contents : made);
				sizes.push(keep ? size : to);
			}
			latest = { key: name, files, sizes };
			return latest;
		};
		const total = async (setting: Setting) => (await encodeAll(setting)).files.reduce((sum, bytes) => sum + bytes.length, fixed + 400);
		const setting = await findSetting(total, PICTURE_SIDES, maxBytes, { floor: 45, lowest: 30 });
		const made = await encodeAll(setting ?? { step: PICTURE_SIDES[PICTURE_SIDES.length - 1], quality: 30 });
		for (const [i, { ref, stream }] of jpegs.entries()) {
			if (made.files[i] === stream.contents) continue;
			const { dict } = stream;
			dict.set(key("Width"), lib.PDFNumber.of(made.sizes[i].width));
			dict.set(key("Height"), lib.PDFNumber.of(made.sizes[i].height));
			dict.set(key("ColorSpace"), key("DeviceRGB"));
			dict.set(key("BitsPerComponent"), lib.PDFNumber.of(8));
			dict.set(key("Filter"), key("DCTDecode"));
			dict.delete(key("DecodeParms"));
			pdf.context.assign(ref, lib.PDFRawStream.of(dict, made.files[i]));
		}
		const saved = await saveWithMinimum(pdf, minBytes);
		smallest = { ...facts, ...saved, method: "pictures", over: saved.bytes.length > maxBytes, setting };
		if (!smallest.over) return smallest;
	}
	if (!allowPages) return smallest;

	const built = await buildPicturePdf(await photographPages(original, file.name, progress), minBytes, maxBytes, progress);
	const asPages: ShrunkPdf = { ...facts, ...built, method: "pages", over: built.bytes.length > maxBytes };
	return asPages.over && asPages.bytes.length >= smallest.bytes.length ? smallest : asPages;
}

/** JPEG pictures that can be swapped safely: plain gray or RGB, no color-key mask, no inverted values. */
async function embeddedJpegs(pdf: PDFDocument, key: (name: string) => PDFName): Promise<EmbeddedJpeg[]> {
	const lib = await import("pdf-lib");
	const channels = (space: unknown): number => {
		if (space instanceof lib.PDFName) return { DeviceRGB: 3, DeviceGray: 1 }[space.decodeText()] ?? 0;
		if (!(space instanceof lib.PDFArray)) return 0;
		const family = space.lookup(0);
		if (!(family instanceof lib.PDFName) || family.decodeText() !== "ICCBased") return 0;
		const profile = space.lookup(1);
		const count = profile instanceof lib.PDFRawStream ? profile.dict.lookup(key("N")) : null;
		return count instanceof lib.PDFNumber ? count.asNumber() : 0;
	};
	const found: EmbeddedJpeg[] = [];
	for (const [ref, object] of pdf.context.enumerateIndirectObjects()) {
		if (!(object instanceof lib.PDFRawStream)) continue;
		const { dict, contents } = object;
		if (dict.lookup(key("Subtype")) !== key("Image") || dict.has(key("Mask")) || dict.has(key("Decode"))) continue;
		const filter = dict.lookup(key("Filter"));
		const only = filter instanceof lib.PDFArray ? (filter.size() === 1 ? filter.lookup(0) : null) : filter;
		if (only !== key("DCTDecode") || ![1, 3].includes(channels(dict.lookup(key("ColorSpace"))))) continue;
		const blob = new Blob([withoutExif(contents) as BlobPart], { type: "image/jpeg" });
		try {
			const bitmap = await createImageBitmap(blob);
			found.push({ ref, stream: object, blob, size: { width: bitmap.width, height: bitmap.height } });
			bitmap.close();
		} catch {
			// A picture this browser cannot read stays as it is.
		}
	}
	return found;
}

async function photographPages(bytes: Uint8Array, name: string, progress: Progress): Promise<PagePlan[]> {
	const { loadPdfJs, renderPdfPageToCanvas } = await import("../pdfjs");
	const { damagedMessage, explainViewerError, PdfFileError } = await import("../pdf/open-pdf");
	const { getDocument } = await loadPdfJs();
	// pdf.js takes over the buffer it is given, so it gets a copy.
	const task = getDocument({ data: bytes.slice() });
	try {
		const document = await task.promise;
		const plans: PagePlan[] = [];
		for (let number = 1; number <= document.numPages; number++) {
			progress(`Turning page ${number} of ${document.numPages} into a picture`);
			const page = await document.getPage(number);
			const { width, height } = page.getViewport({ scale: 1 });
			const { canvas } = await renderPdfPageToCanvas(page, Math.min(200 / 72, PAGE_PICTURE_SIDE / Math.max(width, height)));
			const picture = { width: canvas.width, height: canvas.height, blob: await canvasJpeg(canvas, 95) };
			canvas.width = 0;
			page.cleanup();
			plans.push({ picture, page: { width, height }, at: { x: 0, y: 0, width, height } });
		}
		if (plans.length === 0) throw new PdfFileError(damagedMessage(name));
		return plans;
	} catch (error) {
		throw explainViewerError(error, name);
	} finally {
		await task.destroy();
	}
}
