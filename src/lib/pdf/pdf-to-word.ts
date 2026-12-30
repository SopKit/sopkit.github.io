import type { PdfView } from "@/components/tools/pdf/usePdfView";
import type { loadPdfJs } from "@/lib/pdfjs";
import { turnToRead } from "./reading-direction";
import { type BlockOut, bodySize, type Run, type TextPiece, toBlocks } from "./text-blocks";

/** Turns the text, tables and pictures of a PDF into an editable Word file. */

type PdfJs = Awaited<ReturnType<typeof loadPdfJs>>;

interface PictureOut {
	type: "picture";
	bytes: Uint8Array;
	width: number;
	height: number;
	top: number;
}

interface PageOut {
	width: number;
	height: number;
	/** Empty space around the content, used as the Word margins. */
	margins: { left: number; right: number; top: number; bottom: number };
	blocks: (BlockOut | PictureOut)[];
	/** The page is only a picture of text. */
	scanned: boolean;
	/** The page is a picture with a text layer over it; only the text was used. */
	layered: boolean;
}

export interface WordResult {
	blob: Blob;
	pages: number;
	scanned: number[];
	layered: number[];
	pictures: number;
	tables: number;
	words: number;
	sample: string;
}

const multiply = (m: number[], n: number[]) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];

type Page = Awaited<ReturnType<PdfView["getPage"]>>;

async function snapshot(page: Page, scale: number, rotation = page.rotate): Promise<HTMLCanvasElement> {
	const viewport = page.getViewport({ scale, rotation });
	const canvas = document.createElement("canvas");
	canvas.width = Math.floor(viewport.width);
	canvas.height = Math.floor(viewport.height);
	const canvasContext = canvas.getContext("2d");
	if (!canvasContext) throw new Error("The browser ran out of memory. Close other tabs and try again.");
	await page.render({ canvas, canvasContext, viewport }).promise;
	return canvas;
}

async function cutOut(canvas: HTMLCanvasElement, x: number, y: number, width: number, height: number): Promise<Uint8Array> {
	const part = document.createElement("canvas");
	part.width = Math.max(1, Math.round(width));
	part.height = Math.max(1, Math.round(height));
	part.getContext("2d")?.drawImage(canvas, -Math.round(x), -Math.round(y));
	const blob = await new Promise<Blob | null>((resolve) => part.toBlob(resolve, "image/jpeg", 0.9));
	part.width = 0;
	if (!blob) throw new Error("The browser ran out of memory. Close other tabs and try again.");
	return new Uint8Array(await blob.arrayBuffer());
}

async function readPage(page: Page, pdfjs: PdfJs): Promise<PageOut> {
	const { items } = await page.getTextContent();
	const turn = turnToRead(items as { str?: string; transform?: number[] }[], page.getViewport({ scale: 1 }).transform);
	const rotation = (page.rotate + turn) % 360;
	const viewport = page.getViewport({ scale: 1, rotation });
	const { fnArray, argsArray } = await page.getOperatorList();
	const { OPS } = pdfjs;
	const looks = new Map<string, { bold: boolean; italic: boolean }>();
	const lookOf = (font: string) => {
		let look = looks.get(font);
		if (!look) {
			let info: { name?: string; bold?: boolean; italic?: boolean } = {};
			try {
				info = page.commonObjs.get(font) ?? {};
			} catch {
				// Fonts that never loaded are treated as plain.
			}
			const name = info.name ?? "";
			look = { bold: Boolean(info.bold) || /bold|black|heavy|semibold|demi/i.test(name), italic: Boolean(info.italic) || /italic|oblique/i.test(name) };
			looks.set(font, look);
		}
		return look;
	};
	const pieces: TextPiece[] = [];
	for (const item of items) {
		if (!("str" in item) || !item.str) continue;
		const m = multiply(viewport.transform, item.transform);
		// Text printed sideways, such as a margin note, would break up the lines.
		if (Math.abs(m[1]) > Math.abs(m[0])) continue;
		const text = Array.from(item.str, (char) => (char.charCodeAt(0) < 32 ? " " : char)).join("");
		pieces.push({ text, x: m[4], y: m[5], width: item.width, size: Math.hypot(m[2], m[3]) || item.height, ...lookOf(item.fontName) });
	}
	for (const answer of await writtenOn(page, viewport)) {
		const at = pieces.findIndex(({ y }) => y > answer.y + answer.size * 0.4);
		pieces.splice(at < 0 ? pieces.length : at, 0, answer);
	}
	const boxes: { x: number; y: number; width: number; height: number }[] = [];
	let ctm: number[] = [...viewport.transform];
	const stack: number[][] = [];
	fnArray.forEach((op, index) => {
		const args = argsArray[index];
		if (op === OPS.save) stack.push(ctm);
		else if (op === OPS.restore) ctm = stack.pop() ?? ctm;
		else if (op === OPS.transform) ctm = multiply(ctm, args);
		else if (op === OPS.paintFormXObjectBegin) {
			stack.push(ctm);
			if (args?.[0]) ctm = multiply(ctm, args[0]);
		} else if (op === OPS.paintFormXObjectEnd) ctm = stack.pop() ?? ctm;
		else if (op === OPS.paintImageXObject || op === OPS.paintInlineImageXObject) {
			const xs = [ctm[4], ctm[4] + ctm[0], ctm[4] + ctm[2], ctm[4] + ctm[0] + ctm[2]];
			const ys = [ctm[5], ctm[5] + ctm[1], ctm[5] + ctm[3], ctm[5] + ctm[1] + ctm[3]];
			const [x, y] = [Math.max(0, Math.min(...xs)), Math.max(0, Math.min(...ys))];
			boxes.push({ x, y, width: Math.min(viewport.width, Math.max(...xs)) - x, height: Math.min(viewport.height, Math.max(...ys)) - y });
		}
	});
	const area = viewport.width * viewport.height;
	const letters = pieces.reduce((sum, { text }) => sum + text.trim().length, 0);
	const inside = ({ x, y, width, height }: (typeof boxes)[number]) => pieces.reduce((sum, piece) => sum + (piece.x >= x - 2 && piece.x <= x + width && piece.y >= y - 2 && piece.y <= y + height ? piece.text.trim().length : 0), 0);
	/** A scan or a background under most of the text would repeat the whole page. */
	const under = (box: (typeof boxes)[number]) => {
		const share = letters ? inside(box) / letters : 0;
		const size = (box.width * box.height) / area;
		return (size > 0.5 && share > 0.6) || (size > 0.15 && share > 0.85);
	};
	const large = boxes.filter(({ width, height }) => width >= 24 && height >= 24);
	const pictures = large.filter((box) => !under(box));
	const layered = pictures.length < large.length;
	const size = { width: viewport.width, height: viewport.height };
	if (!letters) {
		if (!fnArray.length) return { ...size, margins: { left: 72, right: 72, top: 72, bottom: 72 }, blocks: [], scanned: false, layered: false };
		const canvas = await snapshot(page, 150 / 72);
		const bytes = await cutOut(canvas, 0, 0, canvas.width, canvas.height);
		canvas.width = 0;
		return { ...size, margins: { left: 0, right: 0, top: 0, bottom: 0 }, blocks: [{ type: "picture", bytes, ...size, top: 0 }], scanned: true, layered: false };
	}
	const blocks: (BlockOut | PictureOut)[] = toBlocks(pieces, viewport.width);
	if (pictures.length) {
		const scale = 200 / 72;
		const canvas = await snapshot(page, scale, rotation);
		for (const { x, y, width, height } of pictures) {
			const at = blocks.findIndex((block) => block.top > y);
			const picture: PictureOut = { type: "picture", bytes: await cutOut(canvas, x * scale, y * scale, width * scale, height * scale), width, height, top: y };
			blocks.splice(at < 0 ? blocks.length : at, 0, picture);
		}
		canvas.width = 0;
	}
	const inch = (value: number) => Math.min(108, Math.max(28, value));
	return {
		...size,
		margins: { left: inch(Math.min(...pieces.map(({ x }) => x))), right: inch(viewport.width - Math.max(...pieces.map(({ x, width }) => x + width))), top: inch(Math.min(...pieces.map(({ y, size: high }) => y - high))), bottom: 36 },
		blocks,
		scanned: false,
		layered,
	};
}

/** Answers in form fields and typed notes. They are not part of the page text of a PDF. */
async function writtenOn(page: Page, viewport: ReturnType<Page["getViewport"]>): Promise<TextPiece[]> {
	const found: TextPiece[] = [];
	for (const note of await page.getAnnotations()) {
		const [ax, ay] = viewport.convertToViewportPoint(note.rect[0], note.rect[1]);
		const [bx, by] = viewport.convertToViewportPoint(note.rect[2], note.rect[3]);
		const box = { left: Math.min(ax, bx), top: Math.min(ay, by), width: Math.abs(ax - bx), height: Math.abs(ay - by) };
		const value = note.fieldType === "Btn" ? (note.checkBox || note.radioButton ? (note.fieldValue && note.fieldValue !== "Off" && note.fieldValue === (note.exportValue ?? note.buttonValue) ? "\u2612" : "\u2610") : "") : note.subtype === "Widget" ? [note.fieldValue ?? ""].flat().join(", ") : note.subtype === "FreeText" ? (note.contentsObj?.str ?? "") : "";
		if (note.hidden || !String(value).trim()) continue;
		const lines = String(value).split(/\r\n?|\n/);
		const size = Math.min(12, Math.max(6, (box.height / lines.length) * 0.7));
		lines.forEach((text, index) => {
			const y = lines.length === 1 ? box.top + box.height / 2 + size * 0.35 : box.top + size * 1.25 * (index + 1);
			found.push({ text, x: box.left + 2, y, width: Math.min(box.width, text.length * size * 0.5), size, bold: false, italic: false });
		});
	}
	return found;
}

export async function pdfToWord(view: PdfView, pdfjs: PdfJs, pageIndexes: number[], title: string, progress: (text: string) => void): Promise<WordResult> {
	const docx = await import("docx");
	const pages: PageOut[] = [];
	for (const [at, index] of pageIndexes.entries()) {
		progress(`Page ${at + 1} of ${pageIndexes.length}`);
		const page = await view.getPage(index + 1);
		pages.push(await readPage(page, pdfjs));
		page.cleanup();
	}
	const twips = (points: number) => Math.round(points * 20);
	const pixels = (points: number) => Math.max(1, Math.round((points * 96) / 72));
	const runsOf = (runs: Run[]) => runs.map(({ text, size, bold, italic }) => new docx.TextRun({ text, bold, italics: italic, size: Math.max(2, Math.round(size * 2)) }));
	const HEADINGS = [undefined, docx.HeadingLevel.HEADING_1, docx.HeadingLevel.HEADING_2, docx.HeadingLevel.HEADING_3];
	const SIDES = { left: docx.AlignmentType.LEFT, center: docx.AlignmentType.CENTER, right: docx.AlignmentType.RIGHT };
	let pictures = 0;
	let tables = 0;
	const words: string[] = [];
	const sections = pages.map(({ width, height, margins, blocks, scanned }) => {
		const room = width - margins.left - margins.right;
		const children = blocks.map((block) => {
			if (block.type === "picture") {
				if (!scanned) pictures++;
				const scale = Math.min(1, room / block.width, (height - margins.top - margins.bottom - (scanned ? 20 : 0)) / block.height);
				return new docx.Paragraph({ spacing: { before: 0, after: 0 }, children: [new docx.ImageRun({ type: "jpg", data: block.bytes, transformation: { width: pixels(block.width * scale), height: pixels(block.height * scale) } })] });
			}
			if (block.type === "table") {
				tables++;
				const total = twips(room);
				return new docx.Table({
					width: { size: total, type: docx.WidthType.DXA },
					columnWidths: block.widths.map((share) => Math.round(total * share)),
					rows: block.rows.map((row) => {
						words.push(row.map((cell) => cell.map(({ text }) => text).join("")).join("\t"));
						return new docx.TableRow({ children: row.map((cell, column) => new docx.TableCell({ width: { size: Math.round(total * block.widths[column]), type: docx.WidthType.DXA }, margins: { left: 80, right: 80, top: 40, bottom: 40 }, children: [new docx.Paragraph({ children: runsOf(cell) })] })) });
					}),
				});
			}
			words.push(block.runs.map(({ text }) => text).join(""));
			return new docx.Paragraph({ heading: HEADINGS[block.heading], alignment: SIDES[block.align], spacing: { before: block.heading ? 160 : 0, after: 120 }, children: runsOf(block.runs) });
		});
		return {
			properties: { page: { size: { width: twips(Math.min(width, height)), height: twips(Math.max(width, height)), orientation: width > height ? docx.PageOrientation.LANDSCAPE : docx.PageOrientation.PORTRAIT }, margin: { left: twips(margins.left), right: twips(margins.right), top: twips(margins.top), bottom: twips(margins.bottom), header: 0, footer: 0 } } },
			children,
		};
	});
	const size = bodySize(pages.flatMap(({ blocks }) => blocks.flatMap((block) => (block.type === "paragraph" ? block.runs.map((run) => ({ ...run, x: 0, y: 0, width: 0 })) : []))));
	const black = { color: "000000" };
	const document = new docx.Document({
		title,
		creator: "",
		styles: { default: { document: { run: { font: "Calibri", size: Math.round(size * 2) } }, heading1: { run: black }, heading2: { run: black }, heading3: { run: black } } },
		sections,
	});
	const text = words.join("\n");
	return { blob: await docx.Packer.toBlob(document), pages: pages.length, scanned: pages.flatMap((page, index) => (page.scanned ? [pageIndexes[index] + 1] : [])), layered: pages.flatMap((page, index) => (page.layered ? [pageIndexes[index] + 1] : [])), pictures, tables, words: text.match(/\S+/g)?.length ?? 0, sample: text.slice(0, 1500) };
}
