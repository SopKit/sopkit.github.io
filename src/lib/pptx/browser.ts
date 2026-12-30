/** Browser part of the PowerPoint converter: file checks, pictures and the message under the result. */
import { loadFontsFor } from "../epub/browser";
import { embedPlainPng, readPlainPng } from "../epub/png";
import { PdfFileError, pagesWord, parsePageList } from "../pdf/open-pdf";
import type { Drawn, PageInk } from "../pdf/page-ink";
import { compactRanges } from "../pdf/page-size";
import { canvasPainter } from "../spreadsheet/text-painter";
import type { SlidesReport } from "./to-pdf";

/** Larger pictures are scaled down; a slide on paper needs no more. */
const MAX_SIDE = 2600;

async function decodePicture(ink: PageInk, bytes: Uint8Array): Promise<Drawn | null> {
	const start = new TextDecoder("latin1").decode(bytes.subarray(0, 300)).trimStart();
	const url = URL.createObjectURL(new Blob([bytes as Uint8Array<ArrayBuffer>], start.startsWith("<") ? { type: "image/svg+xml" } : {}));
	try {
		// Inside an <img>, SVG files cannot run scripts or load other files.
		const image = new Image();
		image.src = url;
		await image.decode();
		const [w, h] = [image.naturalWidth || 1000, image.naturalHeight || 1000];
		const scale = Math.min(1, MAX_SIDE / Math.max(w, h));
		const canvas = document.createElement("canvas");
		canvas.width = Math.max(1, Math.round(w * scale));
		canvas.height = Math.max(1, Math.round(h * scale));
		const context = canvas.getContext("2d", { willReadFrequently: true });
		if (!context) return null;
		context.imageSmoothingQuality = "high";
		context.drawImage(image, 0, 0, canvas.width, canvas.height);
		const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
		const drawn = ink.embedPixels(data, canvas.width, canvas.height, canvas.width, canvas.height);
		canvas.width = 0;
		return drawn;
	} catch {
		return null;
	} finally {
		URL.revokeObjectURL(url);
	}
}

/** JPEG and simple PNG files go into the PDF unchanged; the browser decodes the other formats. */
async function picture(ink: PageInk, bytes: Uint8Array): Promise<Drawn | null> {
	if (bytes[0] === 0xff && bytes[1] === 0xd8) {
		try {
			const image = await ink.pdf.embedJpg(bytes);
			return { ref: image.ref, width: image.width, height: image.height };
		} catch {
			return decodePicture(ink, bytes);
		}
	}
	const plain = readPlainPng(bytes);
	if (plain) return { ref: embedPlainPng(ink.pdf, ink.lib, plain), width: plain.width, height: plain.height };
	return decodePicture(ink, bytes);
}

/** Opens the file and says what is wrong with it when it is not a .pptx. */
export async function readPresentation(file: File | undefined): Promise<Record<string, Uint8Array>> {
	if (!file) throw new PdfFileError("Choose a PowerPoint file first.");
	const bytes = new Uint8Array(await file.arrayBuffer());
	if (!bytes.length) throw new PdfFileError(`"${file.name}" is empty (0 bytes). Copy or download it again.`);
	if (bytes[0] === 0xd0 && bytes[1] === 0xcf) throw new PdfFileError(`"${file.name}" is an old .ppt file, or a .pptx locked with a password. Open it in PowerPoint and save a copy as .pptx without a password.`);
	if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) throw new PdfFileError(`"${file.name}" is not a PowerPoint .pptx file inside, whatever its name says.`);
	const { unzipSync } = await import("fflate");
	try {
		const entries = unzipSync(bytes);
		if (Object.keys(entries).some((name) => /^ppt\//i.test(name))) return entries;
	} catch {
		throw new PdfFileError(`"${file.name}" is damaged or incomplete. Copy or download it again.`);
	}
	throw new PdfFileError(`"${file.name}" is a ZIP-type file without slides in it. A Word or Excel file, or a Keynote or OpenDocument presentation, has to be exported as .pptx first.`);
}

const list = (items: string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);
const slides = (numbers: number[]) => `${numbers.length === 1 ? "slide" : "slides"} ${compactRanges(numbers)}`;

/** Says what the PDF holds and names the slides that lost something. */
export function describeResult(report: SlidesReport): string {
	const lines = [`${pagesWord(report.pages)}, one for each slide. Text can be selected and searched.`];
	if (report.hidden) lines.push(`${report.hidden} hidden ${report.hidden === 1 ? "slide was" : "slides were"} left out.`);
	if (report.charts.length) lines.push(`Charts are not converted. A dashed box marks them on ${slides(report.charts)}.`);
	if (report.pictures.length) lines.push(`A picture or object on ${slides(report.pictures)} could not be read (often a WMF or EMF drawing) and is missing.`);
	if (report.replacedFonts.length) lines.push(`These fonts were replaced by a similar one: ${list(report.replacedFonts)}. Lines may break in other places.`);
	if (report.scripts.length) lines.push(`These scripts were drawn as pictures and cannot be selected: ${report.scripts.join("; ")}.`);
	return lines.join("\n");
}

/** The slides as they are in the file: enough to see which scripts they use. */
function* slideTexts(entries: Record<string, Uint8Array>): Generator<string> {
	const decoder = new TextDecoder();
	for (const [name, bytes] of Object.entries(entries)) if (/^ppt\/slide(s|Layouts|Masters)\/[^/]+\.xml$/i.test(name)) yield decoder.decode(bytes);
}

export async function convertPresentation(
	values: { files?: File[]; pages?: string; hidden?: boolean },
	{ signal, onProgress }: { signal?: AbortSignal; onProgress?: (percent: number, label?: string) => void } = {},
): Promise<{ bytes: Uint8Array; text: string }> {
	const file = values.files?.[0];
	const entries = await readPresentation(file);
	const [{ slidesToPdf }, files] = await Promise.all([import("./to-pdf"), loadFontsFor(slideTexts(entries))]);
	const { bytes, report } = await slidesToPdf(
		entries,
		{ parser: new DOMParser(), files, painter: canvasPainter(), picture },
		{
			pick: (count) => {
				try {
					return parsePageList(values.pages, count);
				} catch (error) {
					throw error instanceof PdfFileError ? new PdfFileError(error.message.replace("this document, which has", "this presentation, which has").replace(/ pages?\.$/, (word) => word.replace("page", "slide"))) : error;
				}
			},
			withHidden: Boolean(values.hidden),
			title: (file as File).name.replace(/\.[^.]+$/, ""),
			progress: (share, label) => onProgress?.(share * 100, label),
			signal,
		},
	);
	return { bytes, text: describeResult(report) };
}
