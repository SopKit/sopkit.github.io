import { type PDFDocument, StandardFonts } from "pdf-lib";
import { fileStem, numberBetween, openPdf, pagesWord, parsePageList, PdfFileError, wholeNumber } from "./open-pdf";
import { assertPrintable, parseColor, parsePosition, type StampEdge, type StampSide, stampLine } from "./page-stamps";

/** Page numbers, headers and footers, and Bates numbers: one line of text per page. */

export interface PdfOutput {
	name: string;
	blob?: Blob;
	text?: string;
}

export const pdfBlob = (bytes: Uint8Array) => new Blob([bytes as BlobPart], { type: "application/pdf" });

interface LineStyle {
	edge: StampEdge;
	side: StampSide;
	size: number;
	color: string;
	margin: number;
}

/** Draws one line per listed page and returns how many lines had to be made smaller to fit. */
async function drawLines(pdf: PDFDocument, pages: number[], textFor: (page: number, order: number) => string, style: LineStyle, label: string): Promise<number> {
	const font = await pdf.embedFont(StandardFonts.Helvetica);
	const color = parseColor(style.color);
	let shrunk = 0;
	pages.forEach((index, order) => {
		const text = textFor(index, order).replace(/\s*[\r\n]+\s*/g, " ");
		if (!text.trim()) return;
		assertPrintable(font, text, label);
		const used = stampLine(pdf.getPage(index), font, text, { ...style, color });
		if (used < style.size - 0.01) shrunk++;
	});
	return shrunk;
}

const smallerNote = (count: number) => (count ? ` The text was too wide on ${pagesWord(count)}, so it was made smaller there.` : "");

// --- Page numbers -----------------------------------------------------------

export type NumberStyle = "1, 2, 3" | "i, ii, iii" | "I, II, III" | "a, b, c" | "A, B, C";
export const NUMBER_STYLES: NumberStyle[] = ["1, 2, 3", "i, ii, iii", "I, II, III", "a, b, c", "A, B, C"];

export function formatPageNumber(value: number, style: NumberStyle): string {
	if (style === "1, 2, 3" || value < 1) return String(value);
	if (style === "a, b, c" || style === "A, B, C") {
		// a to z, then aa to zz, the scheme PDF page labels use.
		const letter = String.fromCharCode(97 + ((value - 1) % 26)).repeat(Math.ceil(value / 26));
		return style === "a, b, c" ? letter : letter.toUpperCase();
	}
	const parts: [number, string][] = [[1000, "m"], [900, "cm"], [500, "d"], [400, "cd"], [100, "c"], [90, "xc"], [50, "l"], [40, "xl"], [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"]];
	let rest = value;
	let roman = "";
	for (const [amount, text] of parts) {
		while (rest >= amount) {
			roman += text;
			rest -= amount;
		}
	}
	return style === "i, ii, iii" ? roman : roman.toUpperCase();
}

export interface PageNumberOptions {
	pages: string;
	/** Text with {page} and {total}. */
	format: string;
	start: number;
	style: NumberStyle;
	position: string;
	size: number;
	margin: number;
	color: string;
}

export interface PageNumberResult {
	bytes: Uint8Array;
	numbered: number[];
	first: string;
	last: string;
	shrunk: number;
}

/**
 * {page} counts only the numbered pages, from `start`. {total} is the number the
 * last numbered page gets, so "Page 1 of 8" ends with "Page 8 of 8" when a
 * cover page is left out.
 */
export async function addPageNumbers(pdf: PDFDocument, options: PageNumberOptions): Promise<PageNumberResult> {
	const pages = parsePageList(options.pages, pdf.getPageCount());
	if (!/\{page\}/i.test(options.format)) throw new PdfFileError("The number format needs {page} where the number should go, for example Page {page} of {total}.");
	const start = wholeNumber(options.start, "The first number", 0, 999999);
	const size = numberBetween(options.size, "Text size", 4, 72);
	const margin = numberBetween(options.margin, "Distance from the edge", 0, 300);
	const show = (value: number) => formatPageNumber(value, options.style);
	const lastNumber = start + pages.length - 1;
	const text = (order: number) => options.format.replace(/\{page\}/gi, show(start + order)).replace(/\{total\}/gi, show(lastNumber));
	const shrunk = await drawLines(pdf, pages, (_, order) => text(order), { ...parsePosition(options.position), size, color: options.color, margin }, "The number format");
	return { bytes: await pdf.save(), numbered: pages, first: text(0), last: text(pages.length - 1), shrunk };
}

// --- Header and footer ------------------------------------------------------

export interface HeaderFooterValues {
	files: File[];
	header: string;
	footer: string;
	headerAlign: StampSide;
	footerAlign: StampSide;
	date: string;
	pages: string;
	size: number | string;
	margin: number | string;
	color: string;
}

export async function runHeaderFooter(values: HeaderFooterValues): Promise<PdfOutput[]> {
	const file = values.files?.[0];
	const pdf = await openPdf(file);
	if (!values.header?.trim() && !values.footer?.trim()) throw new PdfFileError("Type a header, a footer or both first.");
	const pages = parsePageList(values.pages, pdf.getPageCount());
	const size = numberBetween(values.size, "Font size", 4, 72);
	const margin = numberBetween(values.margin, "Distance from the edge", 0, 300);
	const total = pdf.getPageCount();
	const fill = (template: string) => (index: number) =>
		String(template ?? "")
			.replace(/\{(file|date|n|total)\}/g, (_, key: string) => ({ file: file.name.replace(/\.pdf$/i, ""), date: values.date, n: String(index + 1), total: String(total) })[key] ?? "");
	const style = { size, margin, color: values.color };
	const shrunk =
		(await drawLines(pdf, pages, fill(values.header), { ...style, edge: "top", side: values.headerAlign }, "The header")) +
		(await drawLines(pdf, pages, fill(values.footer), { ...style, edge: "bottom", side: values.footerAlign }, "The footer"));
	const parts = [values.header?.trim() && "header", values.footer?.trim() && "footer"].filter(Boolean).join(" and ");
	return [
		{
			name: `${fileStem(file.name)}-header-and-footer.pdf`,
			blob: pdfBlob(await pdf.save()),
			text: `Added the ${parts} to ${pages.length} of ${pagesWord(total)}.${shrunk ? " Some lines were too wide for the page and were made smaller to fit." : ""}`,
		},
	];
}

// --- Bates numbers ----------------------------------------------------------

export interface BatesValues {
	files: File[];
	prefix: string;
	suffix: string;
	start: number | string;
	digits: number | string;
	pages: string;
	position: string;
	size: number | string;
	color: string;
}

export const batesLabel = (prefix: string, value: number, digits: number, suffix: string) => `${prefix}${String(value).padStart(digits, "0")}${suffix}`;

/** Numbers one or more PDFs in a single run that carries on from file to file. */
export async function runBates(values: BatesValues): Promise<PdfOutput[]> {
	if (!values.files?.length) throw new PdfFileError("Choose one or more PDF files first.");
	const start = wholeNumber(values.start, "Start at", 0, 999_999_999);
	const digits = wholeNumber(values.digits, "Minimum digits", 1, 12);
	const size = numberBetween(values.size, "Font size", 4, 72);
	const prefix = values.prefix ?? "";
	const suffix = values.suffix ?? "";
	if (values.files.length > 1 && values.pages?.trim()) throw new PdfFileError("A page range works with one file at a time. Clear the Pages box to number several files in a row.");
	// Open everything first, so a locked third file does not leave a half-numbered set.
	const documents: PDFDocument[] = [];
	for (const file of values.files) documents.push(await openPdf(file));
	const label = (value: number) => batesLabel(prefix, value, digits, suffix);
	const outputs: PdfOutput[] = [];
	const index: string[] = [];
	let next = start;
	let shrunk = 0;
	for (const [i, pdf] of documents.entries()) {
		const pages = parsePageList(values.pages, pdf.getPageCount());
		const first = next;
		shrunk += await drawLines(pdf, pages, (_, order) => label(first + order), { ...parsePosition(values.position), size, color: values.color, margin: 24 }, "The prefix or suffix");
		next += pages.length;
		const name = values.files[i].name;
		index.push(`${name}: ${label(first)} to ${label(next - 1)} (${pagesWord(pages.length)})`);
		outputs.push({ name: `${fileStem(name)}-bates.pdf`, blob: pdfBlob(await pdf.save()) });
	}
	const summary = `${index.join("\n")}\nNext free number: ${label(next)}${smallerNote(shrunk)}`;
	return [{ name: "Number ranges", text: summary }, ...outputs];
}
