import type { PDFFont, PDFImage, PDFPage } from "pdf-lib";
import type { DocModel, DocTable, PaperSize } from "./doc-model";

/**
 * Draws a DocModel as a real (selectable text) PDF with pdf-lib.
 *
 * The standard Helvetica font has no rupee sign and no Indian, Cyrillic or East
 * Asian letters. The rupee sign is written as "Rs."; any other missing letter
 * stops the export, because a name printed as "????" on an invoice is worse
 * than no file. Browser printing uses the visitor's own fonts and has no limit.
 */

const PAGE_SIZES: Record<PaperSize, [number, number]> = { A4: [595.28, 841.89], Letter: [612, 792] };
const MARGIN = 42;

export class UnsupportedTextError extends Error {
	characters: string[];
	constructor(characters: string[]) {
		super(
			`The PDF font has no letter for: ${characters.slice(0, 8).join(" ")}. Use Print / Save as PDF instead, which prints with the fonts on your device.`,
		);
		this.name = "UnsupportedTextError";
		this.characters = characters;
	}
}

const REPLACEMENTS: Record<string, string> = {
	"₹": "Rs. ",
	"\t": " ",
	"\u00a0": " ",
	"\u202f": " ",
	"\u2009": " ",
	"\u200b": "",
	"−": "-",
	"‑": "-",
};

/** Text the font can draw, plus the characters it cannot. */
export function toPdfText(raw: string, supported: Set<number>): { text: string; missing: string[] } {
	const missing: string[] = [];
	let text = "";
	for (const char of raw.normalize("NFC")) {
		const replaced = REPLACEMENTS[char] ?? char;
		if (replaced === "\n") {
			text += "\n";
			continue;
		}
		const drawable = Array.from(replaced).every((c) => supported.has(c.codePointAt(0) ?? 0));
		if (drawable) text += replaced;
		else missing.push(char);
	}
	return { text, missing };
}

function modelStrings(model: DocModel): string[] {
	const table = (t?: DocTable) => (t ? [t.title ?? "", ...t.columns.map((c) => c.label), ...t.rows.flat()] : []);
	return [
		model.title,
		model.subtitle ?? "",
		...[model.from, ...model.parties].flatMap((p) => [p.label, p.name, p.details]),
		...model.meta.flat(),
		...table(model.items),
		...table(model.summary),
		...model.totals.flatMap((t) => [t.label, t.value]),
		model.words ?? "",
		...model.blocks.flatMap((b) => [b.title, b.text]),
		...model.signatures,
		model.footnote ?? "",
	];
}

export async function renderDocPdf(model: DocModel, paper: PaperSize): Promise<Uint8Array> {
	const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
	const pdf = await PDFDocument.create();
	pdf.setTitle(`${model.title} ${model.meta[0]?.[1] ?? ""}`.trim());
	const regular = await pdf.embedFont(StandardFonts.Helvetica);
	const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
	const supported = new Set(regular.getCharacterSet());

	const missing = [...new Set(modelStrings(model).flatMap((s) => toPdfText(s, supported).missing))];
	if (missing.length) throw new UnsupportedTextError(missing);
	const safe = (raw: string) => toPdfText(raw, supported).text;

	const ink = rgb(0.09, 0.1, 0.12);
	const muted = rgb(0.36, 0.38, 0.42);
	const line = rgb(0.82, 0.84, 0.86);
	const shade = rgb(0.95, 0.955, 0.96);

	const [pageWidth, pageHeight] = PAGE_SIZES[paper];
	const right = pageWidth - MARGIN;
	const inner = right - MARGIN;
	const bottom = MARGIN + 18;
	let page: PDFPage = pdf.addPage([pageWidth, pageHeight]);
	let y = pageHeight - MARGIN;

	const width = (text: string, size: number, font: PDFFont) => font.widthOfTextAtSize(text, size);

	function wrap(raw: string, max: number, size: number, font: PDFFont): string[] {
		const out: string[] = [];
		for (const paragraph of safe(raw).split("\n")) {
			let current = "";
			for (const word of paragraph.split(/ +/)) {
				const joined = current ? `${current} ${word}` : word;
				if (width(joined, size, font) <= max) {
					current = joined;
					continue;
				}
				if (current) out.push(current);
				current = "";
				for (const char of word) {
					if (current && width(current + char, size, font) > max) {
						out.push(current);
						current = "";
					}
					current += char;
				}
			}
			out.push(current);
		}
		while (out.length && !out[out.length - 1]) out.pop();
		return out;
	}

	function text(raw: string, x: number, at: number, size = 9.5, font = regular, color = ink) {
		page.drawText(raw, { x, y: at, size, font, color });
	}

	function textRight(raw: string, x: number, at: number, size = 9.5, font = regular, color = ink) {
		text(raw, x - width(raw, size, font), at, size, font, color);
	}

	function newPage() {
		page = pdf.addPage([pageWidth, pageHeight]);
		y = pageHeight - MARGIN;
	}

	function need(height: number) {
		if (y - height < bottom) newPage();
	}

	/** Draws lines downwards from `at`; returns the y below the last one. */
	function stack(lines: string[], x: number, at: number, size: number, font = regular, color = ink, gap = 1.35): number {
		let cursor = at;
		for (const value of lines) {
			cursor -= size * gap;
			text(value, x, cursor, size, font, color);
		}
		return cursor;
	}

	// Header: sender on the left, title and reference block on the right.
	const leftWidth = inner * 0.54;
	const rightWidth = inner * 0.42;
	let leftY = y;
	if (model.logo) {
		const image = await embedLogo(pdf, model.logo);
		if (image) {
			const scale = Math.min(150 / image.width, 48 / image.height);
			page.drawImage(image, { x: MARGIN, y: y - image.height * scale, width: image.width * scale, height: image.height * scale });
			leftY -= image.height * scale + 6;
		}
	}
	if (model.from.label) leftY = stack([safe(model.from.label)], MARGIN, leftY, 8, regular, muted);
	leftY = stack(wrap(model.from.name, leftWidth, 13, bold), MARGIN, leftY, 13, bold);
	leftY = stack(wrap(model.from.details, leftWidth, 9.5, regular), MARGIN, leftY - 2, 9.5, regular, muted);

	const titleSize = width(safe(model.title), 22, bold) > rightWidth ? 16 : 22;
	let rightY = y;
	for (const value of wrap(model.title, rightWidth, titleSize, bold)) {
		rightY -= titleSize * 1.1;
		textRight(value, right, rightY, titleSize, bold);
	}
	if (model.subtitle) {
		for (const value of wrap(model.subtitle, rightWidth, 8.5, regular)) {
			rightY -= 12;
			textRight(value, right, rightY, 8.5, regular, muted);
		}
	}
	rightY -= 6;
	const metaLeft = right - rightWidth;
	for (const [label, value] of model.meta) {
		const labelText = safe(label);
		const values = wrap(value, rightWidth - width(labelText, 9, regular) - 12, 9.5, bold);
		values.forEach((entry, index) => {
			rightY -= 13;
			if (index === 0) text(labelText, metaLeft, rightY, 9, regular, muted);
			textRight(entry, right, rightY, 9.5, bold);
		});
	}
	y = Math.min(leftY, rightY) - 16;
	page.drawLine({ start: { x: MARGIN, y }, end: { x: right, y }, thickness: 1.2, color: ink });
	y -= 6;

	// Other parties side by side.
	if (model.parties.length) {
		const column = inner / model.parties.length;
		let lowest = y;
		model.parties.forEach((party, index) => {
			const x = MARGIN + column * index;
			let cursor = stack([safe(party.label)], x, y, 8, regular, muted, 1.6);
			cursor = stack(wrap(party.name, column - 16, 10.5, bold), x, cursor, 10.5, bold);
			cursor = stack(wrap(party.details, column - 16, 9.5, regular), x, cursor, 9.5, regular, muted);
			lowest = Math.min(lowest, cursor);
		});
		y = lowest - 16;
	}

	function table(spec: DocTable, size: number) {
		const total = spec.columns.reduce((sum, c) => sum + c.width, 0);
		let cursorX = MARGIN;
		const columns = spec.columns.map((c) => {
			const w = (c.width / total) * inner;
			const box = { ...c, x: cursorX, w };
			cursorX += w;
			return box;
		});
		const pad = 5;
		const lead = size * 1.3;
		const cell = (value: string, c: (typeof columns)[number], font: PDFFont) => wrap(value, c.w - pad * 2, size, font);
		const drawCells = (cells: string[][], font: PDFFont, color = ink) => {
			columns.forEach((c, i) => {
				cells[i].forEach((value, row) => {
					const at = y - pad - size * 0.85 - row * lead;
					if (c.align === "right") textRight(value, c.x + c.w - pad, at, size, font, color);
					else text(value, c.x + pad, at, size, font, color);
				});
			});
		};
		const header = columns.map((c) => cell(c.label, c, bold));
		const headerHeight = Math.max(...header.map((h) => h.length)) * lead + pad * 1.6;
		const drawHeader = () => {
			page.drawRectangle({ x: MARGIN, y: y - headerHeight, width: inner, height: headerHeight, color: shade });
			drawCells(header, bold);
			y -= headerHeight;
		};
		if (spec.title) {
			need(headerHeight + 50);
			y = stack([safe(spec.title)], MARGIN, y, 8.5, bold, muted) - 5;
		}
		need(headerHeight + 30);
		drawHeader();
		for (const row of spec.rows) {
			const cells = columns.map((c, i) => cell(row[i] ?? "", c, regular));
			const height = Math.max(1, ...cells.map((c) => c.length)) * lead + pad * 1.6;
			if (y - height < bottom && height < pageHeight - MARGIN * 2 - headerHeight) {
				newPage();
				drawHeader();
			}
			drawCells(cells, regular);
			y -= height;
			page.drawLine({ start: { x: MARGIN, y }, end: { x: right, y }, thickness: 0.5, color: line });
		}
	}

	table(model.items, model.items.columns.length > 7 ? 8 : 9);

	// Totals on the right.
	if (model.totals.length) {
		need(model.totals.length * 18 + 14);
		y -= 8;
		const boxLeft = MARGIN + inner * 0.52;
		for (const total of model.totals) {
			const height = total.strong ? 22 : 16;
			const font = total.strong ? bold : regular;
			const size = total.strong ? 11 : 9.5;
			if (total.strong) page.drawRectangle({ x: boxLeft, y: y - height, width: right - boxLeft, height, color: shade });
			const at = y - height / 2 - size * 0.35;
			text(safe(total.label), boxLeft + 6, at, size, font);
			textRight(safe(total.value), right - 6, at, size, font);
			y -= height;
		}
		y -= 6;
	}
	if (model.words) {
		const words = wrap(model.words, inner, 9.5, regular);
		need(words.length * 13 + 8);
		y = stack(words, MARGIN, y, 9.5) - 8;
	}
	if (model.summary) {
		y -= 6;
		table(model.summary, 8.5);
		y -= 4;
	}
	for (const block of model.blocks) {
		if (!block.text.trim()) continue;
		const lines = wrap(block.text, inner, 9.5, regular);
		need(Math.min(lines.length, 4) * 13 + 26);
		y = stack([safe(block.title)], MARGIN, y - 6, 8.5, bold, muted);
		for (const value of lines) {
			if (y - 13 < bottom) newPage();
			y = stack([value], MARGIN, y, 9.5);
		}
		y -= 4;
	}
	if (model.signatures.length) {
		need(74);
		const column = inner / Math.max(2, model.signatures.length);
		y -= 48;
		model.signatures.forEach((label, index) => {
			const x = model.signatures.length === 1 ? right - column + 16 : MARGIN + column * index;
			page.drawLine({ start: { x, y }, end: { x: x + column - 16, y }, thickness: 0.7, color: ink });
			text(safe(label), x, y - 12, 8.5, regular, muted);
		});
		y -= 18;
	}
	if (model.footnote) {
		const lines = wrap(model.footnote, inner, 8.5, regular);
		need(lines.length * 12 + 10);
		y = stack(lines, MARGIN, y - 6, 8.5, regular, muted);
	}

	const pages = pdf.getPages();
	if (pages.length > 1) {
		pages.forEach((p, index) => {
			const label = `Page ${index + 1} of ${pages.length}`;
			p.drawText(label, { x: right - width(label, 8, regular), y: MARGIN - 8, size: 8, font: regular, color: muted });
		});
	}
	return pdf.save();

	async function embedLogo(target: typeof pdf, dataUrl: string): Promise<PDFImage | null> {
		if (dataUrl.startsWith("data:image/png")) return target.embedPng(dataUrl);
		if (dataUrl.startsWith("data:image/jpeg")) return target.embedJpg(dataUrl);
		return null;
	}
}
