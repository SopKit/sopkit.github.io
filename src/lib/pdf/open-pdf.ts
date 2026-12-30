import { PDFDocument } from "pdf-lib";

/** Error text a visitor can act on. Thrown by the PDF tools and shown as it is. */
export class PdfFileError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "PdfFileError";
	}
}

export const lockedMessage = (name: string) =>
	`"${name}" is locked with a password or with editing restrictions, so it cannot be changed here. Make an unlocked copy with the PDF Unlocker tool (leave its password box empty if the file opens without one), then choose that copy.`;

export const damagedMessage = (name: string) =>
	`"${name}" is damaged or incomplete, so its pages cannot be read. Download or copy the file again. If you only have this copy, try the PDF Repair tool first.`;

export const notPdfMessage = (name: string) =>
	`"${name}" is not a PDF inside, whatever its name says. Open it in the program that made it and save or export it as a PDF.`;

/** PDF readers accept the "%PDF-" mark anywhere in the first 1,024 bytes. */
export function looksLikePdf(bytes: Uint8Array): boolean {
	const head = new TextDecoder("latin1").decode(bytes.subarray(0, 1024));
	return head.includes("%PDF-");
}

export async function readPdfBytes(file: File | undefined, what = "a PDF file"): Promise<Uint8Array> {
	if (!file) throw new PdfFileError(`Choose ${what} first.`);
	const bytes = new Uint8Array(await file.arrayBuffer());
	if (!bytes.length) throw new PdfFileError(`"${file.name}" is empty (0 bytes). Copy or download it again.`);
	if (!looksLikePdf(bytes)) throw new PdfFileError(notPdfMessage(file.name));
	return bytes;
}

/** Opens a PDF for editing with pdf-lib and turns its library errors into plain advice. */
export async function openPdf(file: File | undefined, what?: string): Promise<PDFDocument> {
	const bytes = await readPdfBytes(file, what);
	const name = (file as File).name;
	try {
		const pdf = await PDFDocument.load(bytes, { updateMetadata: false });
		// A cut-off file can load and still have no readable page tree.
		if (!pdf.getPages().length) throw new Error("no pages");
		return pdf;
	} catch (error) {
		// pdf-lib's EncryptedPDFError is compiled to ES5, so instanceof does not recognise it.
		if (/is encrypted/i.test(error instanceof Error ? error.message : "")) throw new PdfFileError(lockedMessage(name));
		throw new PdfFileError(damagedMessage(name));
	}
}

/** Why a viewer could not open this file. */
export async function unreadableMessage(file: File): Promise<string> {
	const head = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
	return head.length && !looksLikePdf(head) ? notPdfMessage(file.name) : damagedMessage(file.name);
}

/** The same advice for errors from pdf.js. `passwordLabel` names the password box of the tool, if it has one. */
export function explainViewerError(error: unknown, name: string, passwordLabel = ""): Error {
	const { name: kind, code, message } = (error ?? {}) as { name?: string; code?: number; message?: string };
	if (kind === "PasswordException") {
		return new PdfFileError(
			code === 2
				? `That password does not open "${name}". Check capital letters and try again.`
				: passwordLabel
					? `"${name}" needs a password to open. Type it in the "${passwordLabel}" box and run the tool again.`
					: `"${name}" needs a password to open, and this page could not open it. Make an unlocked copy with the PDF Unlocker tool, then choose that copy.`,
		);
	}
	if (kind === "InvalidPDFException" || kind === "FormatError" || /Invalid PDF|XRef|page dictionary/i.test(message ?? "")) {
		return new PdfFileError(damagedMessage(name));
	}
	return error instanceof Error ? error : new Error(String(error));
}

export const fileStem = (name = "document.pdf") => name.replace(/\.[^.]+$/, "") || "document";

/** Parses "1, 3-5" into zero-based page indexes in document order. Blank means every page. */
export function parsePageList(input: unknown, pageCount: number): number[] {
	const text = String(input ?? "").trim();
	if (!text) return Array.from({ length: pageCount }, (_, i) => i);
	const chosen = new Set<number>();
	for (const token of text.split(/[\s,;]+/).filter(Boolean)) {
		const match = /^(\d+)(?:[-–](\d+)?)?$/.exec(token);
		if (!match) throw new PdfFileError(`"${token}" is not a page or a range. Write pages like 1, 3-5 or 2- for page 2 to the end.`);
		const start = Number(match[1]);
		const end = match[2] ? Number(match[2]) : /[-–]$/.test(token) ? pageCount : start;
		if (start < 1 || end < 1 || start > pageCount || end > pageCount) {
			throw new PdfFileError(`"${token}" is outside this document, which has ${pageCount} ${pageCount === 1 ? "page" : "pages"}.`);
		}
		for (let page = Math.min(start, end); page <= Math.max(start, end); page++) chosen.add(page - 1);
	}
	return [...chosen].sort((a, b) => a - b);
}

export function wholeNumber(value: unknown, label: string, min: number, max: number): number {
	const number = typeof value === "string" && !value.trim() ? Number.NaN : Number(value);
	if (!Number.isInteger(number) || number < min || number > max) {
		throw new PdfFileError(`${label} must be a whole number from ${min.toLocaleString("en-US")} to ${max.toLocaleString("en-US")}.`);
	}
	return number;
}

export function numberBetween(value: unknown, label: string, min: number, max: number): number {
	const number = typeof value === "string" && !value.trim() ? Number.NaN : Number(value);
	if (!Number.isFinite(number) || number < min || number > max) {
		throw new PdfFileError(`${label} must be a number from ${min} to ${max}.`);
	}
	return number;
}

export const pagesWord = (count: number) => `${count.toLocaleString("en-US")} ${count === 1 ? "page" : "pages"}`;
