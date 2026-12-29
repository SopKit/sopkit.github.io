/** Turns PDF pages into pictures: PNG, WebP, BMP, TIFF, and slides that hold one picture each. */
import type { EngineOutputItem } from "@/lib/engines/types";
import { numberBetween, PdfFileError, pagesWord } from "./open-pdf";
import type { PdfDocument, PdfJs } from "./page-text";

export interface Runtime {
	signal?: AbortSignal;
	onProgress?: (percent: number, label?: string) => void;
}

/** Browsers refuse larger drawing areas, or return an empty picture without an error. */
const MAX_SIDE = 16384;
const MAX_PIXELS = 64_000_000;

/** Highest resolution at which a page of this size (in points) still fits a canvas. */
export function highestDpi(width: number, height: number): number {
	return Math.floor(Math.min((72 * MAX_SIDE) / Math.max(width, height), 72 * Math.sqrt(MAX_PIXELS / (width * height))));
}

/** File name with zeros in front of the number, so that page 2 sorts before page 10. */
export function pageFileName(stem: string, page: number, pageCount: number, extension: string): string {
	return `${stem}-page-${String(page).padStart(String(pageCount).length, "0")}.${extension}`;
}

export async function drawPage(document: PdfDocument, page: number, dpi: number, transparent = false): Promise<HTMLCanvasElement> {
	const source = await document.getPage(page);
	const natural = source.getViewport({ scale: 1 });
	const limit = highestDpi(natural.width, natural.height);
	if (dpi > limit) {
		throw new PdfFileError(`Page ${page} at ${dpi} DPI would need more pixels than a browser can draw. Set the resolution to ${limit} DPI or less.`);
	}
	const viewport = source.getViewport({ scale: dpi / 72 });
	const canvas = window.document.createElement("canvas");
	canvas.width = Math.max(1, Math.round(viewport.width));
	canvas.height = Math.max(1, Math.round(viewport.height));
	// pdf.js asks for a drawing area without transparency, unless the canvas already has one with it.
	if (transparent) canvas.getContext("2d");
	await source.render({ canvas, viewport, ...(transparent ? { background: "rgba(0,0,0,0)" } : {}) }).promise;
	source.cleanup();
	return canvas;
}

export function pictureBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
	return new Promise((resolve, reject) =>
		canvas.toBlob(
			(blob) => {
				if (blob?.type === type) resolve(blob);
				else if (blob && type === "image/webp") reject(new PdfFileError("This browser cannot write WebP pictures. Safari is the usual case. Use Chrome, Edge or Firefox, or make PNG pictures instead."));
				else reject(new PdfFileError("The browser ran out of memory for this page. Lower the resolution or choose fewer pages."));
			},
			type,
			quality,
		),
	);
}

async function eachPage(document: PdfDocument, pages: number[], { signal, onProgress }: Runtime, use: (page: number, at: number) => Promise<void>): Promise<void> {
	for (const [at, index] of pages.entries()) {
		signal?.throwIfAborted();
		onProgress?.((at / pages.length) * 100, `Page ${at + 1} of ${pages.length}`);
		await use(index + 1, at);
	}
}

export const fileSize = (bytes: number) => (bytes < 1_000_000 ? `${Math.max(1, Math.round(bytes / 1000))} KB` : `${(bytes / 1_000_000).toFixed(1)} MB`);

/** "1,241 × 1,754 pixels", or a range when the pages differ. */
function sizesText(sizes: [number, number][]): string {
	const kinds = new Set(sizes.map(([w, h]) => `${w} × ${h}`));
	return kinds.size === 1 ? `${[...kinds][0]} pixels${sizes.length > 1 ? " each" : ""}` : `${kinds.size} different sizes, the first ${sizes[0][0]} × ${sizes[0][1]} pixels`;
}

export interface PictureOptions {
	format: "png" | "webp" | "bmp";
	dpi: unknown;
	quality?: unknown;
	transparent?: boolean;
}

export async function pdfToPictures(document: PdfDocument, pages: number[], stem: string, options: PictureOptions, runtime: Runtime = {}): Promise<EngineOutputItem[]> {
	const { format } = options;
	const dpi = numberBetween(options.dpi, "Resolution", 20, 1200);
	const quality = format === "webp" ? numberBetween(options.quality, "Quality", 1, 100) / 100 : undefined;
	const out: EngineOutputItem[] = [];
	const sizes: [number, number][] = [];
	let total = 0;
	await eachPage(document, pages, runtime, async (page) => {
		const canvas = await drawPage(document, page, dpi, options.transparent && format !== "bmp");
		try {
			sizes.push([canvas.width, canvas.height]);
			let blob: Blob;
			if (format === "bmp") {
				const { encodeBmp } = await import("@/lib/engines/bmp.js");
				const context = canvas.getContext("2d");
				if (!context) throw new PdfFileError("The browser could not read the drawn page.");
				blob = encodeBmp(context.getImageData(0, 0, canvas.width, canvas.height), dpi);
			} else {
				blob = await pictureBlob(canvas, `image/${format}`, quality);
				if (format === "png") {
					const { setDensity } = await import("@/lib/image/density");
					blob = new Blob([setDensity(new Uint8Array(await blob.arrayBuffer()), dpi) as Uint8Array<ArrayBuffer>], { type: "image/png" });
				}
			}
			total += blob.size;
			out.push({ name: pageFileName(stem, page, document.numPages, format), blob });
		} finally {
			canvas.width = 0;
		}
	});
	return [{ name: "Result", text: `${out.length} ${out.length === 1 ? "picture" : "pictures"} at ${dpi} DPI, ${sizesText(sizes)}, ${fileSize(total)} in all.` }, ...out];
}

export async function pdfToTiff(document: PdfDocument, pages: number[], stem: string, options: { dpi: unknown; together: boolean; colour: "colour" | "grey" | "fax" }, runtime: Runtime = {}): Promise<EngineOutputItem[]> {
	const dpi = numberBetween(options.dpi, "Resolution", 20, 1200);
	const [{ packPage, buildTiff }, { APP_NAME }] = await Promise.all([import("./tiff-writer"), import("@/lib/engines/brand")]);
	const file = (parts: ReturnType<typeof packPage>[], name: string) => ({ name, blob: new Blob([buildTiff(parts, dpi, APP_NAME) as Uint8Array<ArrayBuffer>], { type: "image/tiff" }) });
	const packed: ReturnType<typeof packPage>[] = [];
	const out: EngineOutputItem[] = [];
	const sizes: [number, number][] = [];
	await eachPage(document, pages, runtime, async (page) => {
		const canvas = await drawPage(document, page, dpi);
		try {
			sizes.push([canvas.width, canvas.height]);
			const context = canvas.getContext("2d");
			if (!context) throw new PdfFileError("The browser could not read the drawn page.");
			const part = packPage(context.getImageData(0, 0, canvas.width, canvas.height), options.colour);
			if (options.together) packed.push(part);
			else out.push(file([part], pageFileName(stem, page, document.numPages, "tif")));
		} finally {
			canvas.width = 0;
		}
	});
	if (options.together) out.push(file(packed, `${stem}.tif`));
	const total = out.reduce((sum, item) => sum + (item.blob?.size ?? 0), 0);
	const kind = { colour: "color, LZW compression", grey: "gray, LZW compression", fax: "black and white, CCITT Group 4 compression" }[options.colour];
	return [{ name: "Result", text: `${out.length === 1 ? "1 TIFF file" : `${out.length} TIFF files`} with ${pagesWord(pages.length)} at ${dpi} DPI, ${sizesText(sizes)}, ${kind}, ${fileSize(total)}.` }, ...out];
}

const SLIDE_SHAPES: Record<string, [number, number]> = { "Widescreen 16:9": [13.333, 7.5], "Standard 4:3": [10, 7.5] };

/** Size of the slides in inches. PowerPoint allows 1 to 56 inches a side. */
export function slideSize(shape: string, width: number, height: number): [number, number] {
	const fixed = SLIDE_SHAPES[shape];
	if (fixed) return fixed;
	const scale = Math.min(1, (56 * 72) / Math.max(width, height));
	return [Math.max(1, (width * scale) / 72), Math.max(1, (height * scale) / 72)];
}

/** One slide for each page, with the page as a picture. */
export async function pdfToSlides(document: PdfDocument, _pdfjs: PdfJs, pages: number[], stem: string, options: { shape: string; notes: boolean }, runtime: Runtime = {}): Promise<EngineOutputItem[]> {
	const { default: PptxGenJS } = await import("pptxgenjs");
	const first = (await document.getPage(pages[0] + 1)).getViewport({ scale: 1 });
	const [width, height] = slideSize(options.shape, first.width, first.height);
	const deck = new PptxGenJS();
	deck.defineLayout({ name: "PAGE", width, height });
	deck.layout = "PAGE";
	deck.title = stem;
	let withText = 0;
	await eachPage(document, pages, runtime, async (page) => {
		const source = await document.getPage(page);
		const natural = source.getViewport({ scale: 1 });
		// About 2,400 pixels on the long side stay sharp on a 4K screen without making the file huge.
		const dpi = Math.min(300, (2400 * 72) / Math.max(natural.width, natural.height));
		const canvas = await drawPage(document, page, dpi);
		try {
			const factor = Math.min(width / canvas.width, height / canvas.height);
			const [w, h] = [canvas.width * factor, canvas.height * factor];
			// Text pages are sharper and often smaller as PNG; pages with photos are far smaller as JPEG.
			const png = canvas.toDataURL("image/png");
			const jpeg = canvas.toDataURL("image/jpeg", 0.9);
			const slide = deck.addSlide();
			slide.addImage({ data: png.length < jpeg.length * 1.5 ? png : jpeg, w, h, x: (width - w) / 2, y: (height - h) / 2, altText: `Page ${page}` });
			if (options.notes) {
				const { items } = await source.getTextContent();
				const text = items.map((item) => ("str" in item ? item.str + (item.hasEOL ? "\n" : "") : "")).join("").replace(/\u0000/g, "").trim();
				if (text) {
					slide.addNotes(text);
					withText++;
				}
			}
		} finally {
			canvas.width = 0;
		}
	});
	const blob = (await deck.write({ outputType: "blob", compression: true })) as Blob;
	const notes = !options.notes ? "" : withText ? ` The text of ${pagesWord(withText)} is in the speaker notes.` : " No page has text that could go into the speaker notes: they are scans or pictures.";
	return [
		{ name: "Result", text: `${pages.length} ${pages.length === 1 ? "slide" : "slides"}, each with a picture of one page. The words on the slides cannot be edited.${notes}` },
		{ name: `${stem}.pptx`, blob: new Blob([blob], { type: "application/vnd.openxmlformats-officedocument.presentationml.presentation" }) },
	];
}
