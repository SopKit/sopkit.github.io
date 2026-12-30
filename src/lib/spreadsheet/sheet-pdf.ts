/**
 * Lays out worksheets on pages and writes them as a PDF with real text.
 * Everything is measured in worksheet points; one scale per sheet then shrinks
 * the finished layout onto the paper, the way Excel's "Fit to" does.
 */
import type { PDFDocument, PDFName, PDFRef } from "pdf-lib";
import { isAccentMark, baseLetter, normalizeText, reportCharacters } from "../epub/characters";
import { type FontFiles, FontSet, drawable } from "../epub/fonts";
import { ShapedFace, shapedOps, syllables } from "../epub/indic";
import { type Region, builtinFormat, showValue } from "./number-format";
import { RUPEE, RUPEE_CODE, RUPEE_WIDTH, rupeeFont } from "./rupee";
import { type Border, type Cell, type CellFont, type CellStyle, type Merge, type Row, type Sheet, type Workbook, WorkbookError } from "./workbook";

export interface SheetPdfOptions {
	/** Paper size in points, upright. */
	pageWidth: number;
	pageHeight: number;
	margin: number;
	orientation: "auto" | "portrait" | "landscape";
	/** All columns on one page, the whole sheet on one page, or full size with extra pages. */
	fit: "width" | "page" | "none";
	region: Region;
	gridLines: boolean;
	colours: boolean;
	repeatTitles: boolean;
	includeHidden: boolean;
	footer: boolean;
}

export interface TextPicture {
	/** Size in points at the requested font size, and the distance from the top to the baseline. */
	width: number;
	height: number;
	ascent: number;
	/** Empty strip on the left, which leaves room for letters that lean out. */
	offset: number;
	pixelWidth: number;
	pixelHeight: number;
	rgba: Uint8ClampedArray | Uint8Array;
}

/** Draws text the PDF font cannot spell, with the fonts of the device. */
export interface TextPainter {
	width(text: string, font: CellFont): number;
	paint(text: string, font: CellFont, colour: string, scale: number): TextPicture | null;
}

export interface SheetReport {
	name: string;
	pages: number;
	landscape: boolean;
	/** 1 means full size. */
	scale: number;
	/** Size of ordinary cell text on paper, in points. */
	textSize: number;
	hiddenRows: number;
	hiddenColumns: number;
}

export interface SheetPdf {
	bytes: Uint8Array;
	pages: number;
	sheets: SheetReport[];
	/** Sheets that had nothing to print. */
	empty: string[];
	/** Cells whose text had to be drawn as a picture, and the writing systems involved. */
	pictureCells: number;
	scripts: string[];
}

export interface RunControl {
	signal?: AbortSignal;
	onProgress?(step: { label: string; fraction: number }): void;
}

export const MAX_PAGES = 5000;

const PAD_X = 3;
const PAD_Y = 1.5;
const LINE = 1.2;
const FOOTER = 16;
/** Widest column made for text when the workbook does not set a width. */
const TEXT_COLUMN = 230;
const pause = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/** Column width in points from Excel's width in characters (7 pixels each at the usual default font). */
const pointsOf = (characters: number) => Math.trunc(((256 * characters + Math.trunc(128 / 7)) / 256) * 7) * 0.75;

interface Block {
	/** Position in the lists of printed rows and columns. */
	row: number;
	column: number;
	rowSpan: number;
	/** Columns the box covers; text may also run over the empty cells that follow. */
	columnSpan: number;
	reach: number;
	style: CellStyle;
	lines: string[];
	widths: number[];
	colour: string;
	align: "left" | "center" | "right";
	picture: boolean;
	/** Height of the text. */
	height: number;
}

interface PagePart {
	row: number;
	/** Part of a row that is taller than a page; 0 and the row height otherwise. */
	from: number;
	to: number;
}

interface Plan {
	sheet: Sheet;
	report: SheetReport;
	widths: number[];
	heights: number[];
	/** First and last column of each page across. */
	groups: [number, number][];
	pages: PagePart[][];
	blocks: Block[];
	/** Index into `blocks` of the first block of each row. */
	rowStart: number[];
	/** Blocks that reach over several rows. */
	tall: Block[];
	pageWidth: number;
	pageHeight: number;
	scale: number;
}

class TextMeasure {
	private readonly widths = new Map<string, Map<string, number>>();
	private readonly covered = new Map<number, boolean>();
	readonly canDraw: (codePoint: number) => boolean;

	constructor(
		private readonly fonts: FontSet,
		files: FontFiles,
		readonly painter: TextPainter | null,
	) {
		this.canDraw = drawable(files);
	}

	/** False when some character has no glyph and no plain letter to stand in. */
	covers(text: string): boolean {
		if (/^[\x20-\x7e\xa0-\xff\n]*$/.test(text)) return true;
		for (const char of text) {
			const c = char.codePointAt(0);
			let ok = this.covered.get(c);
			if (ok === undefined) {
				const base = baseLetter(c);
				ok = c === 10 || c === 0xa0 || c === RUPEE || this.canDraw(c) || isAccentMark(c) || (base !== 0 && this.canDraw(base));
				this.covered.set(c, ok);
			}
			if (!ok) return false;
		}
		return true;
	}

	width(text: string, font: CellFont, picture: boolean): number {
		if (picture && this.painter) return this.painter.width(text, font);
		const style = (font.bold ? "b" : "") + (font.italic ? "i" : "");
		let known = this.widths.get(style);
		if (!known) this.widths.set(style, (known = new Map()));
		let total = 0;
		// Letters of Indian scripts join, so a word is measured as a whole.
		for (const char of /[\u0900-\u0d7f]/.test(text) ? text.split(/(\u20b9|\s+)/).filter(Boolean) : text) {
			let width = known.get(char);
			if (width === undefined) {
				width = char.codePointAt(0) === RUPEE ? RUPEE_WIDTH : this.fonts.runs(char, font.bold, font.italic, false).reduce((sum, run) => sum + run.codePoints.reduce((w, p) => w + run.face.width(p), 0), 0);
				known.set(char, width);
			}
			total += width;
		}
		return (total * font.size) / 1000;
	}

	/** Breaks text at spaces, or inside a word that is wider than the line. */
	wrap(text: string, font: CellFont, picture: boolean, room: number): string[] {
		const measure = (part: string) => this.width(part, font, picture);
		const out: string[] = [];
		for (const paragraph of text.split("\n")) {
			if (measure(paragraph) <= room) {
				out.push(paragraph);
				continue;
			}
			let line = "";
			let used = 0;
			for (const word of paragraph.match(/\s+|\S+/g) ?? []) {
				const width = measure(word);
				if (used + width <= room) {
					line += word;
					used += width;
					continue;
				}
				if (/^\s/.test(word)) {
					// The line is full; the space is dropped with the break.
					out.push(line);
					line = "";
					used = 0;
					continue;
				}
				if (line.trim()) out.push(line.trimEnd());
				line = "";
				used = 0;
				if (width <= room) {
					line = word;
					used = width;
					continue;
				}
				for (const char of syllables(word)) {
					const w = measure(char);
					if (line && used + w > room) {
						out.push(line);
						line = "";
						used = 0;
					}
					line += char;
					used += w;
				}
			}
			if (line.trim()) out.push(line.trimEnd());
		}
		return out;
	}
}

const isLight = (hex: string) => [0, 2, 4].every((i) => Number.parseInt(hex.slice(i, i + 2), 16) > 200);

/** The header to repeat: what the workbook says, or a first row that holds nothing but labels. */
function titleRows(sheet: Sheet, rows: Row[]): [number, number] | null {
	if (sheet.titleRows) {
		const [first, last] = sheet.titleRows;
		const inside = rows.flatMap((row, i) => (row.index >= first && row.index <= last ? [i] : []));
		return inside.length ? [inside[0], inside[inside.length - 1]] : null;
	}
	const filled = rows[0]?.cells.filter((c) => c.value !== null) ?? [];
	return filled.length > 1 && filled.every((c) => typeof c.value === "string" && !c.error) ? [0, 0] : null;
}

function planSheet(book: Workbook, sheet: Sheet, options: SheetPdfOptions, text: TextMeasure, missing: Map<number, number>, count: { pictures: number }): Plan | null {
	const { region, colours } = options;
	const styleOf = (cell: Cell | undefined) => book.styles[cell?.style ?? 0] ?? book.styles[0];
	const visible = (cell: Cell) => {
		if (cell.value !== null) return true;
		const style = styleOf(cell);
		return Object.keys(style.borders).length > 0 || (colours && style.fill !== "" && style.fill !== "ffffff");
	};

	// Rows and columns to print: everything up to the last cell with a value, a border or a fill.
	let lastRow = -1;
	let lastColumn = -1;
	for (const row of sheet.rows) {
		for (const cell of row.cells) {
			if (!visible(cell)) continue;
			lastRow = Math.max(lastRow, row.index);
			lastColumn = Math.max(lastColumn, cell.column);
		}
	}
	if (lastRow < 0) return null;
	const stored = new Map(sheet.rows.map((row) => [row.index, row]));
	const rows: Row[] = [];
	let hiddenRows = 0;
	for (let index = 0; index <= lastRow; index++) {
		const row = stored.get(index) ?? { index, hidden: false, height: 0, fixed: false, cells: [] };
		if (row.hidden && !options.includeHidden) hiddenRows++;
		else rows.push(row);
	}
	const range = (index: number) => sheet.columns.find((c) => index >= c.first && index <= c.last);
	const columns: number[] = [];
	let hiddenColumns = 0;
	for (let index = 0; index <= lastColumn; index++) {
		if (range(index)?.hidden && !options.includeHidden) hiddenColumns++;
		else columns.push(index);
	}
	if (rows.length === 0 || columns.length === 0) return null;
	const columnAt = new Map(columns.map((index, i) => [index, i]));
	const rowAt = new Map(rows.map((row, i) => [row.index, i]));

	// Merged areas in terms of printed rows and columns; hidden parts drop out.
	const merged = new Map<number, Merge>();
	const cover = new Map<number, Merge>();
	const firstCell = new Map<Merge, Cell>();
	/** A merged area takes its outer borders from the cells along its edges. */
	const edges = new Map<Merge, CellStyle["borders"]>();
	const key = (row: number, column: number) => row * 16_384 + column;
	for (const merge of sheet.merges) {
		const across = columns.flatMap((index, i) => (index >= merge.left && index <= merge.right ? [i] : []));
		const down: number[] = [];
		for (let index = merge.top; index <= Math.min(merge.bottom, lastRow); index++) if (rowAt.has(index)) down.push(rowAt.get(index));
		if (across.length === 0 || down.length === 0) continue;
		const area = { top: down[0], bottom: down[down.length - 1], left: across[0], right: across[across.length - 1] };
		merged.set(key(area.top, area.left), area);
		edges.set(area, {});
		// The value lives in the top left cell, which may itself be hidden.
		const cell = stored.get(merge.top)?.cells.find((c) => c.column === merge.left);
		if (cell) firstCell.set(area, cell);
		for (let r = area.top; r <= area.bottom; r++) for (let c = area.left; c <= area.right; c++) cover.set(key(r, c), area);
	}

	// Text of every cell, on one line for now.
	const blocks: Block[] = [];
	const rowStart: number[] = [];
	const tall: Block[] = [];
	const occupied: Set<number>[] = [];
	const natural = columns.map(() => ({ text: 0, number: 0, used: false }));
	const oneLine: number[] = [];
	for (const [r, row] of rows.entries()) {
		rowStart.push(blocks.length);
		const filled = new Set<number>();
		occupied.push(filled);
		for (const own of row.cells) {
			const c = columnAt.get(own.column);
			if (c !== undefined && own.value !== null) filled.add(c);
		}
		const cells = row.cells.filter((cell) => columnAt.has(cell.column)).map((cell) => ({ cell, c: columnAt.get(cell.column) }));
		for (let c = 0; merged.size > 0 && c < columns.length; c++) if (merged.has(key(r, c)) && !cells.some((x) => x.c === c)) cells.push({ cell: { column: columns[c], value: null, error: false, style: 0 }, c });
		cells.sort((a, b) => a.c - b.c);
		for (const { cell: own, c } of cells) {
			const area = cover.get(key(r, c));
			if (area) {
				const { left, right, top, bottom } = styleOf(own).borders;
				const edge = edges.get(area);
				if (c === area.left && left) edge.left = left;
				if (c === area.right && right) edge.right = right;
				if (r === area.top && top) edge.top = top;
				if (r === area.bottom && bottom) edge.bottom = bottom;
				if (area.top !== r || area.left !== c) continue;
			}
			const cell = (area && firstCell.get(area)) || own;
			const plain = styleOf(cell);
			const style = area || cell.font ? { ...plain, ...(area ? { borders: edges.get(area) } : {}), font: { ...plain.font, ...cell.font } } : plain;
			if (cell.value === null && !visible(cell) && !area) continue;
			const code = book.formats.get(style.numberFormat) ?? builtinFormat(style.numberFormat, region);
			const shown = cell.value === null ? { text: "", colour: "" } : cell.error ? { text: String(cell.value), colour: "" } : showValue(cell.value, code, region, book.date1904);
			const label = normalizeText(shown.text.replace(/\r\n?/g, "\n").replace(/\t/g, "    ")).replace(/\n+$/, "");
			const picture = !text.covers(label);
			if (picture) {
				count.pictures++;
				for (const char of label) missing.set(char.codePointAt(0), (missing.get(char.codePointAt(0)) ?? 0) + 1);
			}
			const isText = typeof cell.value === "string" && !cell.error;
			const align = ({ left: "left", fill: "left", justify: "left", center: "center", centerContinuous: "center", distributed: "center", right: "right" } as const)[style.horizontal] ?? (isText ? "left" : typeof cell.value === "number" ? "right" : "center");
			const chosen = colours ? shown.colour || style.font.colour : "";
			const block: Block = {
				row: r,
				column: c,
				rowSpan: area ? area.bottom - area.top + 1 : 1,
				columnSpan: area ? area.right - area.left + 1 : 1,
				reach: area ? area.right - area.left + 1 : 1,
				style,
				// A row squeezed to a hairline is a way of hiding notes; its text stays out.
				lines: label && !(row.fixed && row.height < 6) ? [label] : [],
				widths: [],
				// White text needs the dark fill it was made for, which may be one that is not read.
				colour: chosen && !(sheet.unreadFills && !style.fill && isLight(chosen)) ? chosen : "000000",
				align,
				picture,
				height: 0,
			};
			const width = label ? Math.max(...label.split("\n").map((l) => text.width(l, style.font, picture))) + 2 * PAD_X + style.indent * 6.75 : 0;
			oneLine.push(width);
			const mayOverflow = isText && align === "left" && !style.wrap && c + 1 < columns.length && !filled.has(c + 1);
			if (label && block.columnSpan === 1) {
				natural[c].used = true;
				if (!isText) natural[c].number = Math.max(natural[c].number, width);
				else if (!mayOverflow) natural[c].text = Math.max(natural[c].text, width);
			}
			if (block.rowSpan > 1) tall.push(block);
			blocks.push(block);
		}
	}
	rowStart.push(blocks.length);

	const widths = columns.map((index, c) => {
		const set = range(index);
		const { text: wide, number, used } = natural[c];
		if (set?.width) {
			const base = pointsOf(set.width);
			// The PDF font is a little wider than Calibri, so a tight column may grow by a quarter before text wraps.
			return Math.max(6, base, number, Math.min(wide, base * 1.25));
		}
		return used ? Math.max(24, number, Math.min(wide, TEXT_COLUMN)) : pointsOf(sheet.defaultWidth || 9.14);
	});
	const total = widths.reduce((sum, w) => sum + w, 0);

	const upright = options.pageWidth - 2 * options.margin;
	const landscape = options.orientation === "landscape" || (options.orientation === "auto" && (options.fit === "page" ? total > rows.length * LINE * book.defaultFont.size * 1.1 : sheet.landscape || total > upright));
	const pageWidth = landscape ? options.pageHeight : options.pageWidth;
	const pageHeight = landscape ? options.pageWidth : options.pageHeight;
	const paperWidth = pageWidth - 2 * options.margin;
	const paperHeight = pageHeight - 2 * options.margin - (options.footer ? FOOTER : 0);
	let scale = options.fit === "none" ? 1 : Math.min(1, paperWidth / total);

	const groups: [number, number][] = [];
	if (options.fit === "none") {
		let start = 0;
		let used = 0;
		for (let c = 0; c < widths.length; c++) {
			widths[c] = Math.min(widths[c], paperWidth);
			if (used + widths[c] > paperWidth + 0.01 && c > start) {
				groups.push([start, c - 1]);
				start = c;
				used = 0;
			}
			used += widths[c];
		}
		groups.push([start, widths.length - 1]);
	} else groups.push([0, widths.length - 1]);
	const groupEnd = widths.map((_, c) => groups.find(([a, b]) => c >= a && c <= b)[1]);

	// Wrap text to the final widths and grow the rows that need it.
	const base = Math.max(12, book.defaultFont.size * 1.36);
	const heights = rows.map((row) => row.height || base);
	const steps = rows.map(() => 0);
	const sum = (list: number[], from: number, to: number) => {
		let all = 0;
		for (let i = from; i < to; i++) all += list[i];
		return all;
	};
	for (const [i, block] of blocks.entries()) {
		if (block.lines.length === 0) continue;
		const { font } = block.style;
		const last = groupEnd[block.column];
		if (block.columnSpan === 1 && block.align === "left" && !block.style.wrap && oneLine[i] > widths[block.column]) {
			while (block.column + block.reach <= last && !occupied[block.row].has(block.column + block.reach) && !cover.has(key(block.row, block.column + block.reach))) block.reach++;
		}
		const end = Math.min(block.column + block.reach, last + 1);
		let room = sum(widths, block.column, end);
		// Text past the last column may use the empty rest of the page.
		if (block.reach > 1 && block.columnSpan === 1 && end === last + 1) room = Math.max(room, paperWidth / scale - sum(widths, groups.find(([, b]) => b === last)[0], block.column));
		room -= 2 * PAD_X + block.style.indent * 6.75;
		block.lines = text.wrap(block.lines[0], font, block.picture, Math.max(room, font.size) + 0.01);
		block.widths = block.lines.map((line) => text.width(line, font, block.picture));
		block.height = block.lines.length * font.size * LINE;
		if (block.rowSpan === 1) heights[block.row] = Math.max(heights[block.row], block.height + 2 * PAD_Y);
		steps[block.row] = Math.max(steps[block.row], font.size * LINE);
	}
	for (const block of tall) {
		const lack = block.height + 2 * PAD_Y - sum(heights, block.row, block.row + block.rowSpan);
		if (lack > 0) heights[block.row + block.rowSpan - 1] += lack;
	}
	if (options.fit === "page") scale = Math.min(scale, paperHeight / sum(heights, 0, heights.length));

	return {
		sheet,
		report: { name: sheet.name, pages: 0, landscape, scale, textSize: book.defaultFont.size * scale, hiddenRows, hiddenColumns },
		widths,
		heights,
		groups,
		pages: paginate(heights, paperHeight / scale, options.repeatTitles && options.fit !== "page" ? titleRows(sheet, rows) : null, tall, steps),
		blocks,
		rowStart,
		tall,
		pageWidth,
		pageHeight,
		scale,
	};
}

/** Splits rows into pages. Rows joined by a merged cell stay together when they fit on one page. */
export function paginate(heights: number[], body: number, titles: [number, number] | null, tall: { row: number; rowSpan: number }[], steps: number[] = []): PagePart[][] {
	const pages: PagePart[][] = [];
	const whole = (row: number): PagePart => ({ row, from: 0, to: heights[row] });
	let head: PagePart[] = [];
	if (titles) {
		for (let row = titles[0]; row <= titles[1]; row++) head.push(whole(row));
		if (head.reduce((sum, part) => sum + part.to, 0) > body / 3) head = [];
	}
	const headHeight = head.reduce((sum, part) => sum + part.to, 0);
	const lastTitle = head.length > 0 ? titles[1] : -1;
	const joined = new Map<number, number>();
	for (const { row, rowSpan } of tall) joined.set(row, Math.max(joined.get(row) ?? row, row + rowSpan - 1));
	let page: PagePart[] = [];
	let used = 0;
	const turn = () => {
		pages.push(page);
		page = [];
		used = 0;
	};
	const open = (row: number) => {
		if (page.length === 0 && row > lastTitle) {
			page = [...head];
			used = headHeight;
		}
	};
	const fresh = () => page.length === 0 || (head.length > 0 && page.length === head.length && page[0] === head[0]);
	for (let row = 0; row < heights.length; ) {
		let last = joined.get(row) ?? row;
		for (let r = row; r <= last; r++) last = Math.max(last, joined.get(r) ?? r);
		let height = 0;
		for (let r = row; r <= last; r++) height += heights[r];
		const room = body - (row > lastTitle ? headHeight : 0);
		if (height > room + 0.01) last = row;
		const need = last === row ? heights[row] : height;
		open(row);
		if (need <= room + 0.01) {
			if (used + need > body + 0.01 && !fresh()) {
				turn();
				open(row);
			}
			for (let r = row; r <= last; r++) page.push(whole(r));
			used += need;
		} else {
			// One row is taller than a page: continue it on the next ones.
			if (!fresh()) {
				turn();
				open(row);
			}
			const step = steps[row] || room;
			const slice = Math.max(1, Math.floor((room - PAD_Y) / step)) * step;
			for (let from = 0, to = 0; to < need; from = to) {
				if (from > 0) {
					turn();
					open(row);
				}
				to = Math.min(need, from === 0 ? slice + (steps[row] ? PAD_Y : 0) : from + slice);
				page.push({ row, from, to });
				used += to - from;
			}
		}
		row = last + 1;
	}
	if (page.length > 0) turn();
	return pages;
}

const rgb = (hex: string) => [0, 2, 4].map((i) => +(Number.parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3)).join(" ");
const f = (n: number) => String(+n.toFixed(2));

export async function sheetsToPdf(book: Workbook, chosen: Sheet[], options: SheetPdfOptions, files: FontFiles, painter: TextPainter | null, title: string, control: RunControl = {}): Promise<SheetPdf> {
	const lib = await import("pdf-lib");
	const pdf = await lib.PDFDocument.create();
	const fonts = await FontSet.create(pdf, lib, "sans", files);
	const text = new TextMeasure(fonts, files, painter);
	const missing = new Map<number, number>();
	const count = { pictures: 0 };
	const plans: Plan[] = [];
	const empty: string[] = [];
	let total = 0;
	for (const [i, sheet] of chosen.entries()) {
		control.signal?.throwIfAborted();
		control.onProgress?.({ label: `Laying out ${sheet.name}`, fraction: (0.4 * i) / chosen.length });
		await pause();
		const plan = planSheet(book, sheet, options, text, missing, count);
		if (!plan) {
			empty.push(sheet.name);
			continue;
		}
		plan.report.pages = plan.pages.length * plan.groups.length;
		total += plan.report.pages;
		if (total > MAX_PAGES) throw new WorkbookError(`This would make more than ${MAX_PAGES.toLocaleString("en-US")} pages. Choose fewer sheets, larger paper, or keep all columns on one page.`);
		plans.push(plan);
	}
	if (plans.length === 0) throw new WorkbookError(chosen.length === 1 ? `The sheet "${chosen[0].name}" is empty, so there is nothing to print.` : "The chosen sheets are empty, so there is nothing to print.");

	const writer = new PageWriter(pdf, lib, fonts, text, options);
	const starts: { title: string; page: PDFRef }[] = [];
	let done = 0;
	for (const plan of plans) {
		for (const group of plan.groups) {
			for (const part of plan.pages) {
				if (done % 10 === 0) {
					control.signal?.throwIfAborted();
					control.onProgress?.({ label: `Writing page ${done + 1} of ${total}`, fraction: 0.4 + (0.55 * done) / total });
					await pause();
				}
				done++;
				const page = writer.page(plan, group, part, options.footer ? `Page ${done} of ${total}` : "");
				if (group === plan.groups[0] && part === plan.pages[0]) starts.push({ title: plan.sheet.name, page });
			}
		}
	}
	fonts.write(pdf, lib, writer.used);
	if (starts.length > 1) addBookmarks(pdf, lib, starts);
	pdf.setTitle(title);
	pdf.setProducer("SopKit");
	pdf.setCreator("SopKit");
	control.onProgress?.({ label: "Saving the PDF", fraction: 0.97 });
	await pause();
	const bytes = await pdf.save();
	return { bytes, pages: total, sheets: plans.map((p) => p.report), empty, pictureCells: count.pictures, scripts: reportCharacters(missing, text.canDraw).groups.map((g) => g.name) };
}

function addBookmarks(pdf: PDFDocument, lib: typeof import("pdf-lib"), starts: { title: string; page: PDFRef }[]): void {
	const { context } = pdf;
	const root = context.nextRef();
	const refs = starts.map(() => context.nextRef());
	for (const [i, { title, page }] of starts.entries()) {
		context.assign(
			refs[i],
			context.obj({
				Title: lib.PDFHexString.fromText(title),
				Parent: root,
				Dest: [page, "Fit"],
				...(i > 0 ? { Prev: refs[i - 1] } : {}),
				...(i < refs.length - 1 ? { Next: refs[i + 1] } : {}),
			}),
		);
	}
	context.assign(root, context.obj({ Type: "Outlines", First: refs[0], Last: refs[refs.length - 1], Count: refs.length }));
	pdf.catalog.set(lib.PDFName.of("Outlines"), root);
}

/** Writes the drawing commands of one page at a time. */
class PageWriter {
	/** Font names used so far in the whole document. */
	readonly used = new Set<string>();
	private readonly pictures = new Map<string, { name: string; ref: PDFRef; picture: TextPicture } | null>();
	private ops: string[] = [];
	private pageFonts = new Set<string>();
	private pageImages = new Map<string, PDFRef>();
	private readonly rupees = new Map<string, PDFRef>();

	constructor(
		private readonly pdf: PDFDocument,
		private readonly lib: typeof import("pdf-lib"),
		private readonly fonts: FontSet,
		private readonly measure: TextMeasure,
		private readonly options: SheetPdfOptions,
	) {}

	page(plan: Plan, [first, last]: [number, number], parts: PagePart[], label: string): PDFRef {
		const { margin } = this.options;
		const page = this.pdf.addPage([plan.pageWidth, plan.pageHeight]);
		this.ops = [`q ${plan.scale.toFixed(5)} 0 0 ${plan.scale.toFixed(5)} ${f(margin)} ${f(plan.pageHeight - margin)} cm`];
		this.pageFonts = new Set();
		this.pageImages = new Map();

		const lefts = [0];
		for (let c = first; c <= last; c++) lefts.push(lefts[lefts.length - 1] + plan.widths[c]);
		const left = (c: number) => lefts[Math.min(Math.max(c, first), last + 1) - first];
		// Top of each printed row on this page, counted down from the top margin.
		const tops: number[] = [];
		let y = 0;
		for (const part of parts) {
			tops.push(y);
			y += part.to - part.from;
		}

		interface Box { block: Block; x: number; y: number; width: number; height: number; part: PagePart; offset: number }
		const boxes: Box[] = [];
		const place = (block: Block, i: number) => {
			if (block.column > last || block.column + block.columnSpan - 1 < first) return;
			const part = parts[i];
			let height = part.to - part.from;
			for (let j = i + 1; j < parts.length && parts[j].row < block.row + block.rowSpan && parts[j].row > part.row; j++) height += parts[j].to - parts[j].from;
			const x = left(block.column);
			boxes.push({ block, x, y: tops[i], width: left(block.column + block.columnSpan) - x, height, part, offset: part.from });
		};
		for (const [i, part] of parts.entries()) {
			for (let b = plan.rowStart[part.row]; b < plan.rowStart[part.row + 1]; b++) place(plan.blocks[b], i);
			// A merged area that began on the page before continues here.
			if (i === 0 || parts[i - 1].row !== part.row - 1) {
				for (const block of plan.tall) {
					if (block.row < part.row && block.row + block.rowSpan > part.row && !parts.some((p) => p.row === block.row)) place({ ...block, lines: [], rowSpan: block.row + block.rowSpan - part.row, row: part.row }, i);
				}
			}
		}

		if (this.options.colours) {
			for (const { block, x, y: top, width, height } of boxes) {
				if (block.style.fill && block.style.fill !== "ffffff") this.ops.push(`${rgb(block.style.fill)} rg ${f(x)} ${f(-top - height)} ${f(width)} ${f(height)} re f`);
			}
		}
		if (this.options.gridLines) this.grid(plan, boxes, parts, tops, first, last, left);
		this.borders(boxes);
		let colour = "";
		for (const box of boxes) {
			if (box.block.lines.length === 0 || box.block.column < first) continue;
			if (box.block.colour !== colour || box.block.picture) {
				colour = box.block.colour;
				this.ops.push(`${rgb(colour)} rg`);
			}
			this.text(box.block, box.x, box.y, left(box.block.column + box.block.columnSpan) - box.x, box.height, plan.heights[box.part.row], box.part, plan.scale);
		}
		this.ops.push("Q");

		if (label) {
			const font: CellFont = { size: 8, bold: false, italic: false, underline: false, colour: "" };
			const baseline = margin + 2;
			const room = plan.pageWidth - 2 * margin;
			const width = this.measure.width(label, font, false);
			this.ops.push("0.35 g");
			this.line(label, plan.pageWidth - margin - width, baseline, font);
			let name = normalizeText(plan.sheet.name);
			if (this.measure.covers(name)) {
				while (name && this.measure.width(name, font, false) > room - width - 20) name = name.slice(0, -1);
				this.line(name, margin, baseline, font);
			} else this.picture(name, margin, baseline, font, "595959", 1);
		}
		this.finish(page);
		return page.ref;
	}

	private grid(plan: Plan, boxes: { block: Block; x: number; y: number; width: number; height: number }[], parts: PagePart[], tops: number[], first: number, last: number, left: (c: number) => number): void {
		// Start from a full lattice, then leave out the lines inside merged cells and under overflowing text.
		const noRight = new Set<string>();
		const noBottom = new Set<string>();
		const partOf = new Map(parts.map((part, i) => [part.row, i]));
		for (const { block } of boxes) {
			const { row, column, rowSpan, columnSpan, reach } = block;
			for (let r = row; r < row + rowSpan; r++) {
				if (!partOf.has(r)) continue;
				for (let c = column; c < column + Math.max(columnSpan, reach) - 1; c++) noRight.add(`${r},${c}`);
				if (r < row + rowSpan - 1) for (let c = column; c < column + columnSpan; c++) noBottom.add(`${r},${c}`);
			}
		}
		const right = left(last + 1);
		this.ops.push("0.78 G 0.4 w");
		const height = tops[tops.length - 1] + parts[parts.length - 1].to - parts[parts.length - 1].from;
		this.ops.push(`0 0 m ${f(right)} 0 l 0 0 m 0 ${f(-height)} l`);
		for (const [i, part] of parts.entries()) {
			const top = tops[i];
			const bottom = top + part.to - part.from;
			for (let c = first; c <= last; c++) if (!noRight.has(`${part.row},${c}`)) this.ops.push(`${f(left(c + 1))} ${f(-top)} m ${f(left(c + 1))} ${f(-bottom)} l`);
			let from = -1;
			for (let c = first; c <= last + 1; c++) {
				const draw = c <= last && !(noBottom.has(`${part.row},${c}`) && i < parts.length - 1);
				if (draw && from < 0) from = c;
				if (!draw && from >= 0) {
					this.ops.push(`${f(left(from))} ${f(-bottom)} m ${f(left(c))} ${f(-bottom)} l`);
					from = -1;
				}
			}
		}
		this.ops.push("S");
	}

	private borders(boxes: { block: Block; x: number; y: number; width: number; height: number }[]): void {
		const lines = new Map<string, string[]>();
		const add = (border: Border | undefined, x1: number, y1: number, x2: number, y2: number) => {
			if (!border) return;
			const pen = `${rgb(this.options.colours ? border.colour : "000000")} RG ${border.width} w`;
			const list = lines.get(pen);
			const op = `${f(x1)} ${f(-y1)} m ${f(x2)} ${f(-y2)} l`;
			if (list) list.push(op);
			else lines.set(pen, [op]);
		};
		for (const { block, x, y, width, height } of boxes) {
			const { left, right, top, bottom } = block.style.borders;
			add(top, x, y, x + width, y);
			add(bottom, x, y + height, x + width, y + height);
			add(left, x, y, x, y + height);
			add(right, x + width, y, x + width, y + height);
		}
		for (const [pen, list] of lines) this.ops.push(pen, ...list, "S");
	}

	private text(block: Block, x: number, y: number, width: number, height: number, rowHeight: number, part: PagePart, scale: number): void {
		const { font, vertical, indent } = block.style;
		const step = font.size * LINE;
		const full = block.rowSpan > 1 ? height : rowHeight;
		const split = part.from > 0 || part.to < rowHeight - 0.01;
		const place = split ? "top" : vertical || (block.rowSpan > 1 ? "bottom" : rowHeight > step * 2 && block.lines.length === 1 ? "top" : "bottom");
		let top = PAD_Y;
		if (place === "center" || place === "distributed" || place === "justify") top = Math.max(PAD_Y, (full - block.height) / 2);
		else if (place === "bottom") top = Math.max(PAD_Y, full - block.height - PAD_Y);
		for (const [i, line] of block.lines.entries()) {
			const at = top + i * step;
			// On a row that runs over several pages each line belongs to one of them.
			const middle = at + step / 2;
			if (split && (middle < part.from || middle >= part.to)) continue;
			if (!line) continue;
			const shift = block.align === "left" ? PAD_X + indent * 6.75 : block.align === "right" ? width - block.widths[i] - PAD_X - indent * 6.75 : (width - block.widths[i]) / 2;
			const baseline = -(y + at - part.from + font.size * 0.95);
			if (block.picture && this.picture(line, x + shift, baseline, font, block.colour, scale)) continue;
			this.line(line, x + shift, baseline, font);
			if (font.underline) this.ops.push(`${f(x + shift)} ${f(baseline - font.size * 0.14)} ${f(block.widths[i])} ${f(font.size * 0.06)} re f`);
		}
	}

	private line(value: string, x: number, y: number, font: CellFont): void {
		const parts: string[] = [];
		for (const [i, piece] of value.split(String.fromCodePoint(RUPEE)).entries()) {
			if (i > 0) {
				const name = font.bold ? "Rb" : "R";
				if (!this.rupees.has(name)) this.rupees.set(name, rupeeFont(this.pdf, font.bold));
				this.pageFonts.add(name);
				parts.push(`/${name} ${f(font.size)} Tf <${RUPEE_CODE}> Tj`);
			}
			for (const { face, codePoints } of this.fonts.runs(piece, font.bold, font.italic, false)) {
				this.pageFonts.add(face.name);
				this.used.add(face.name);
				parts.push(`/${face.name} ${f(font.size)} Tf`);
				if (face instanceof ShapedFace) parts.push(...shapedOps(face, codePoints, font.size));
				else parts.push(`<${codePoints.map((c) => face.code(c)).join("")}> Tj`);
			}
		}
		if (parts.length > 0) this.ops.push(`BT ${f(x)} ${f(y)} Td ${parts.join(" ")} ET`);
	}

	private picture(value: string, x: number, y: number, font: CellFont, colour: string, scale: number): boolean {
		const key = [value, font.size, font.bold, font.italic, colour, scale].join("\u0000");
		let entry = this.pictures.get(key);
		if (entry === undefined) {
			const picture = this.measure.painter?.paint(value, font, colour, scale) ?? null;
			entry = picture && { name: `P${this.pictures.size}`, ref: this.embed(picture), picture };
			this.pictures.set(key, entry);
		}
		if (!entry) return false;
		this.pageImages.set(entry.name, entry.ref);
		const { width, height, ascent, offset } = entry.picture;
		this.ops.push(`q ${f(width)} 0 0 ${f(height)} ${f(x - offset)} ${f(y + ascent - height)} cm /${entry.name} Do Q`);
		return true;
	}

	/** Stores a transparent picture: colours in one image, transparency in another. */
	private embed({ rgba, pixelWidth, pixelHeight }: TextPicture): PDFRef {
		const { context } = this.pdf;
		const pixels = pixelWidth * pixelHeight;
		const colours = new Uint8Array(pixels * 3);
		const alpha = new Uint8Array(pixels);
		for (let i = 0; i < pixels; i++) {
			alpha[i] = rgba[i * 4 + 3];
			if (alpha[i]) colours.set(rgba.subarray(i * 4, i * 4 + 3), i * 3);
		}
		const common = { Type: "XObject", Subtype: "Image", Width: pixelWidth, Height: pixelHeight, BitsPerComponent: 8 };
		const mask = context.register(context.flateStream(alpha, { ...common, ColorSpace: "DeviceGray" }));
		return context.register(context.flateStream(colours, { ...common, ColorSpace: "DeviceRGB", SMask: mask }));
	}

	private finish(page: import("pdf-lib").PDFPage): void {
		const { PDFName, PDFDict } = this.lib;
		const { context } = this.pdf;
		const name = (value: string): PDFName => PDFName.of(value);
		const fontDict = PDFDict.withContext(context);
		for (const [key, ref] of this.fonts.resources(this.pageFonts, name)) fontDict.set(key, ref);
		for (const [key, ref] of this.rupees) if (this.pageFonts.has(key)) fontDict.set(name(key), ref);
		const images = PDFDict.withContext(context);
		for (const [key, ref] of this.pageImages) images.set(name(key), ref);
		const resources = PDFDict.withContext(context);
		resources.set(name("Font"), fontDict);
		resources.set(name("XObject"), images);
		page.node.set(name("Resources"), resources);
		page.node.set(name("Contents"), context.register(context.flateStream(this.ops.join("\n"))));
	}
}
