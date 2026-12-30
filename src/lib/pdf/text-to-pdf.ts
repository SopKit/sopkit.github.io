import type { FontFiles } from "../epub/fonts";
import { isRightToLeft } from "../epub/characters";
import type { TextPainter } from "../spreadsheet/sheet-pdf";
import { PdfFileError } from "./open-pdf";
import { type InkStyle, PageInk } from "./page-ink";
import { syllables } from "../epub/indic";

export const TEXT_FONTS = ["Sans", "Serif", "Monospace"] as const;

export interface TextPdfOptions {
	page: [number, number];
	margin: number;
	size: number;
	font: string;
	title: string;
}

export interface TextPdfResult {
	bytes: Uint8Array;
	pages: number;
	/** Writing systems that were drawn as pictures. */
	scripts: string[];
}

const COLOUR = "111827";
const LINE_HEIGHT = 1.4;
/** Tab stops, counted in characters as in a text editor. */
const TAB = 4;
/** Direction isolates keep full stops and brackets on the correct side of a right-to-left line. */
const RTL_START = "\u2067";
const RTL_END = "\u2069";

/** Decodes a text file: byte order marks first, then UTF-8, then the old Windows encoding. */
export function decodeText(bytes: Uint8Array): string {
	if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes);
	if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder("utf-16be").decode(bytes);
	if (bytes.subarray(0, 4096).includes(0)) throw new PdfFileError("This file is not plain text. Save the document as .txt first, or paste the text into the box.");
	try {
		return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
	} catch {
		return new TextDecoder("windows-1252").decode(bytes);
	}
}

/** Replaces tabs with spaces up to the next tab stop. */
export function expandTabs(line: string, stop = TAB): string {
	if (!line.includes("\t")) return line;
	let out = "";
	let column = 0;
	for (const char of line) {
		const step = char === "\t" ? stop - (column % stop) : 1;
		out += char === "\t" ? " ".repeat(step) : char;
		column += step;
	}
	return out;
}

/** True when the first letter of the line belongs to Arabic, Hebrew or a related script. */
export function startsRightToLeft(line: string): boolean {
	const letter = /\p{L}/u.exec(line)?.[0];
	return letter !== undefined && isRightToLeft(letter.codePointAt(0) ?? 0);
}

/**
 * Breaks one line at spaces so that each part fits. The spaces at the start of
 * the line are kept, and the parts after the first get the same indentation.
 */
export function wrapLine(line: string, width: number, measure: (text: string) => number): string[] {
	const text = line.replace(/\s+$/, "");
	if (!text || measure(text) <= width) return [text];
	const lead = /^ */.exec(text)?.[0] ?? "";
	const indent = measure(lead) <= width / 2 ? lead : "";
	const lines: string[] = [];
	let current = lead;
	let started = false;
	const push = () => {
		lines.push(current.replace(/ +$/, ""));
		current = indent;
		started = false;
	};
	for (const word of PageInk.words(text.slice(lead.length))) {
		if (!word.trim()) {
			if (started) current += word;
			continue;
		}
		if (started && measure(current + word) > width) push();
		if (measure(current + word) <= width) {
			current += word;
			started = true;
			continue;
		}
		// One word is wider than the page: a long web address, for example.
		for (const char of syllables(word)) {
			if (started && measure(current + char) > width) push();
			current += char;
			started = true;
		}
	}
	if (started) push();
	return lines;
}

export async function textToPdf(text: string, options: TextPdfOptions, files: FontFiles, painter: TextPainter | null, progress?: (share: number) => void): Promise<TextPdfResult> {
	if (!text.trim()) throw new PdfFileError("Type or paste some text, or choose a text file. The page would be empty now.");
	const lib = await import("pdf-lib");
	const pdf = await lib.PDFDocument.create();
	if (options.title) pdf.setTitle(options.title);
	const ink = await PageInk.create(pdf, lib, files, painter);
	const style: InkStyle = { size: options.size, mono: options.font === "Monospace", serif: options.font === "Serif", colour: COLOUR };
	const [pageWidth, pageHeight] = options.page;
	const width = pageWidth - options.margin * 2;
	const step = options.size * LINE_HEIGHT;
	const rows = Math.floor((pageHeight - options.margin * 2) / step);
	if (width < options.size * 4 || rows < 1) throw new PdfFileError("The margins leave no room for text of this size. Make the margin or the font size smaller.");
	const measure = (value: string) => ink.width(value, style);

	let row = 0;
	let pages = 0;
	const open = () => {
		ink.startPage();
		row = 0;
		pages++;
	};
	const close = () => ink.endPage(pageWidth, pageHeight);
	const draw = (line: string, rightToLeft: boolean) => {
		if (row >= rows) {
			close();
			open();
		}
		const base = pageHeight - options.margin - row * step - options.size;
		row++;
		if (!line.trim()) return;
		if (rightToLeft) {
			const whole = RTL_START + line.trim() + RTL_END;
			ink.text(whole, pageWidth - options.margin - measure(whole), base, style);
			return;
		}
		// Neighbouring words go together, so that only the words that need it become pictures.
		let x = options.margin;
		let part = "";
		let painted = false;
		const flush = () => {
			if (part) x += ink.text(part, x, base, style);
			part = "";
		};
		for (const word of PageInk.words(line)) {
			const needs = word.trim() ? ink.needsPicture(word) : false;
			if (needs !== painted) flush();
			painted = needs;
			part += word;
		}
		flush();
	};

	open();
	const sheets = text.replace(/^\ufeff/, "").replace(/\r\n?/g, "\n").replace(/\n+$/, "").split("\f");
	for (const [index, sheet] of sheets.entries()) {
		if (index) {
			close();
			open();
		}
		const lines = sheet.split("\n");
		for (const [at, line] of lines.entries()) {
			const rightToLeft = startsRightToLeft(line);
			for (const part of wrapLine(expandTabs(line), width, measure)) draw(part, rightToLeft);
			if (at % 500 === 499) {
				progress?.((index + at / lines.length) / sheets.length);
				await new Promise((resolve) => setTimeout(resolve));
			}
		}
	}
	close();
	ink.finish();
	return { bytes: await pdf.save(), pages, scripts: ink.paintedScripts() };
}
