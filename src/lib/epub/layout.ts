/**
 * Places the blocks of a book on PDF pages: line breaking, justification, page
 * breaks, tables, images, links and the outline. Pages are written as plain
 * content streams, so the text in the PDF is real text that can be selected.
 */
import type { PDFDocument, PDFName, PDFPage, PDFRef } from "pdf-lib";
import { EpubError } from "./archive";
import { normalizeText } from "./characters";
import type { Align, Block, ImageRef, Inline, ParagraphBlock, TableBlock } from "./content";
import type { Face, FontSet } from "./fonts";
import { ShapedFace, shapedOps } from "./indic";
import type { TocEntry } from "./package";

export interface LayoutOptions {
	/** Page size and margin in points. */
	pageWidth: number;
	pageHeight: number;
	margin: number;
	fontSize: number;
	justify: boolean;
	pageNumbers: boolean;
}

interface TextSeg {
	kind: "text";
	face: Face;
	points: number[];
	size: number;
	rise: number;
	width: number;
	href?: string;
}

interface ImageSeg {
	kind: "image";
	image: PlacedImage;
	width: number;
	height: number;
}

type Seg = TextSeg | ImageSeg;

/** Text that is never split across lines, with the space in front of it. */
interface Unit {
	segs: Seg[];
	width: number;
	space: TextSeg | null;
	/** A soft hyphen follows: show a hyphen if the line ends here. */
	soft: boolean;
	/** Forced line break before this unit. */
	hard: boolean;
	anchors: string[];
}

interface Line {
	units: Unit[];
	width: number;
	hyphen: boolean;
	/** Last line of a paragraph or before a forced break: never stretched. */
	end: boolean;
}

export interface PlacedImage {
	name: string;
	ref: PDFRef;
	/** Natural size in CSS pixels. */
	width: number;
	height: number;
}

interface Destination {
	page: number;
	/** Distance from the bottom of the page. */
	y: number;
}

interface LinkArea {
	page: number;
	rect: [number, number, number, number];
	href: string;
}

const HEADING_SCALE = [1, 1.7, 1.45, 1.25, 1.12, 1, 1];
const MAX_PAGES = 10_000;
const POINTS_PER_PIXEL = 0.75;

const n = (value: number) => String(Math.round(value * 100) / 100);

function widthOf(face: Face, points: number[], size: number): number {
	let sum = 0;
	for (const p of points) sum += face.width(p);
	return (sum * size) / 1000;
}

export class BookLayout {
	readonly headings: { title: string; level: number; at: Destination }[] = [];
	missingImages = 0;
	private readonly pages: PDFPage[] = [];
	private readonly usedFonts = new Set<string>();
	private readonly destinations = new Map<string, Destination>();
	private readonly links: LinkArea[] = [];
	private readonly contentWidth: number;
	private readonly bottom: number;

	private ops: string[] = [];
	private pageFonts = new Set<string>();
	private pageImages = new Map<string, PDFRef>();
	/** Cursor, measured down from the top of the page. */
	private y: number;
	private gap = 0;
	/** The previous block was a list item or similar, set close to the next one. */
	private tight = false;
	private filled = false;
	private plainPage = false;
	private pendingAnchors: string[] = [];
	private chapter = "";

	constructor(
		private readonly pdf: PDFDocument,
		private readonly lib: typeof import("pdf-lib"),
		private readonly fonts: FontSet,
		private readonly options: LayoutOptions,
		private readonly loadImage: (ref: ImageRef) => Promise<PlacedImage | null>,
	) {
		this.contentWidth = options.pageWidth - 2 * options.margin;
		this.bottom = options.pageHeight - options.margin;
		this.y = options.margin;
	}

	get pageCount(): number {
		return this.pages.length;
	}

	/* ---------------------------------------------------------------- */
	/* Pages                                                             */
	/* ---------------------------------------------------------------- */

	startChapter(path: string): void {
		this.breakPage();
		this.chapter = path;
		this.pendingAnchors.push(`${path}#`);
	}

	private breakPage(): void {
		if (this.filled) this.finishPage();
		this.gap = 0;
	}

	private finishPage(): void {
		if (this.pages.length >= MAX_PAGES) {
			throw new EpubError("too-large", `This book would need more than ${MAX_PAGES.toLocaleString("en-US")} pages. Choose a larger page or smaller text.`);
		}
		const { pageWidth, pageHeight, margin, fontSize } = this.options;
		const page = this.pdf.addPage([pageWidth, pageHeight]);
		this.pages.push(page);
		if (this.options.pageNumbers && !this.plainPage) {
			const size = Math.min(10, fontSize * 0.85);
			const segs = this.textSegs(String(this.pages.length), { bold: false, italic: false, mono: false, script: 0 }, size);
			const width = segs.reduce((sum, s) => sum + s.width, 0);
			this.drawSegs(segs, (pageWidth - width) / 2, pageHeight - Math.max(margin / 2 - size * 0.35, 10));
		}
		const { PDFName, PDFDict } = this.lib;
		const { context } = this.pdf;
		const name = (s: string): PDFName => PDFName.of(s);
		const fontDict = PDFDict.withContext(context);
		for (const [key, ref] of this.fonts.resources(this.pageFonts, name)) fontDict.set(key, ref);
		const imageDict = PDFDict.withContext(context);
		for (const [key, ref] of this.pageImages) imageDict.set(name(key), ref);
		const resources = PDFDict.withContext(context);
		resources.set(name("Font"), fontDict);
		resources.set(name("XObject"), imageDict);
		page.node.set(name("Resources"), resources);
		page.node.set(name("Contents"), context.register(context.flateStream(this.ops.join("\n"))));

		this.ops = [];
		this.pageFonts = new Set();
		this.pageImages = new Map();
		this.y = margin;
		this.gap = 0;
		this.filled = false;
		this.plainPage = false;
	}

	/** Opens a new page when `height` does not fit below the cursor. */
	private ensure(height: number): void {
		if (this.filled && this.y + this.gap + height > this.bottom + 0.01) this.finishPage();
		if (this.filled) this.y += this.gap;
		this.gap = 0;
	}

	/** Points waiting link targets at the current position. */
	private settleAnchors(extra: string[] = []): void {
		this.filled = true;
		const at = { page: this.pages.length, y: this.options.pageHeight - this.y };
		for (const key of this.pendingAnchors) if (!this.destinations.has(key)) this.destinations.set(key, at);
		this.pendingAnchors = [];
		for (const id of extra) {
			const key = `${this.chapter}#${id}`;
			if (!this.destinations.has(key)) this.destinations.set(key, at);
		}
	}

	private room(): number {
		return this.bottom - this.y - (this.filled ? this.gap : 0);
	}

	/* ---------------------------------------------------------------- */
	/* Blocks                                                            */
	/* ---------------------------------------------------------------- */

	/** Places one block. `next` lets a heading stay with the picture that follows it. */
	async add(block: Block, next?: Block): Promise<void> {
		switch (block.type) {
			case "anchor":
				this.pendingAnchors.push(`${this.chapter}#${block.id}`);
				return;
			case "page-break":
				this.breakPage();
				return;
			case "rule":
				this.rule();
				return;
			case "table":
				await this.table(block);
				return;
			default:
				await this.paragraph(block, block.role === "heading" ? await this.leadingImageHeight(next) : 0);
		}
	}

	/** Height of a large picture at the start of a block, or 0. */
	private async leadingImageHeight(block: Block | undefined): Promise<number> {
		if (block?.type !== "paragraph") return 0;
		const first = block.inlines.find((i) => i.type !== "anchor");
		if (first?.type !== "image") return 0;
		const image = await this.loadImage(first);
		return image ? this.imageSize(image, first).height : 0;
	}

	private rule(): void {
		const size = this.options.fontSize;
		this.gap = Math.max(this.gap, size * 0.8);
		this.ensure(size);
		this.settleAnchors();
		const width = this.contentWidth * 0.3;
		const x = (this.options.pageWidth - width) / 2;
		const y = this.options.pageHeight - this.y;
		this.ops.push(`0.6 G 0.5 w ${n(x)} ${n(y)} m ${n(x + width)} ${n(y)} l S 0 G`);
		this.y += 1;
		this.gap = size * 0.8;
	}

	/** A chapter that is a single picture (usually the cover) fills the page. */
	async fullPageImage(ref: ImageRef): Promise<boolean> {
		const image = await this.loadImage(ref);
		if (!image) return false;
		this.breakPage();
		this.settleAnchors();
		const { pageWidth, pageHeight } = this.options;
		const scale = Math.min(pageWidth / image.width, pageHeight / image.height);
		const width = image.width * scale;
		const height = image.height * scale;
		this.drawImage(image, (pageWidth - width) / 2, (pageHeight - height) / 2, width, height);
		this.plainPage = true;
		this.finishPage();
		return true;
	}

	private async paragraph(block: ParagraphBlock, below: number): Promise<void> {
		// Large pictures stand on their own; small ones (symbols, drop caps) stay in the line.
		const size = this.sizeOf(block);
		const hasText = block.inlines.some((i) => i.type === "text" && i.text.trim() !== "");
		let part: (Inline | PlacedImage)[] = [];
		let first = true;
		const flushText = () => {
			if (part.some((i) => !("type" in i) || i.type === "text")) {
				this.textBlock(first ? block : { ...block, marker: undefined, firstLine: false }, part, size, below);
				first = false;
			} else {
				for (const i of part) if ("type" in i && i.type === "anchor") this.pendingAnchors.push(`${this.chapter}#${i.id}`);
			}
			part = [];
		};
		for (const inline of block.inlines) {
			if (inline.type !== "image") {
				part.push(inline);
				continue;
			}
			const image = await this.loadImage(inline);
			if (!image) {
				this.missingImages++;
				if (inline.alt) part.push({ type: "text", text: ` [${inline.alt}] `, bold: false, italic: true, mono: false, script: 0 });
				continue;
			}
			const shown = this.imageSize(image, inline);
			if (hasText && shown.height <= size * 2) part.push({ ...image, width: shown.width / POINTS_PER_PIXEL, height: shown.height / POINTS_PER_PIXEL });
			else {
				flushText();
				this.imageBlock(image, shown, block.align);
			}
		}
		flushText();
	}

	private imageSize(image: PlacedImage, ref: ImageRef): { width: number; height: number } {
		let width = image.width * POINTS_PER_PIXEL;
		if (ref.share) width = ref.share * this.contentWidth;
		else if (ref.px) width = ref.px * POINTS_PER_PIXEL;
		const maxHeight = this.bottom - this.options.margin;
		const scale = Math.min(1, this.contentWidth / width, maxHeight / ((width * image.height) / image.width));
		return { width: width * scale, height: ((width * image.height) / image.width) * scale };
	}

	private imageBlock(image: PlacedImage, shown: { width: number; height: number }, align: Align): void {
		const space = this.options.fontSize * 0.6;
		this.gap = Math.max(this.gap, space);
		this.ensure(shown.height);
		this.settleAnchors();
		const free = this.contentWidth - shown.width;
		// Most books centre pictures through styles that are not read here.
		const x = this.options.margin + (align === "end" ? free : free / 2);
		this.drawImage(image, x, this.options.pageHeight - this.y - shown.height, shown.width, shown.height);
		this.y += shown.height;
		this.gap = space;
	}

	private drawImage(image: PlacedImage, x: number, y: number, width: number, height: number): void {
		this.pageImages.set(image.name, image.ref);
		this.ops.push(`q ${n(width)} 0 0 ${n(height)} ${n(x)} ${n(y)} cm /${image.name} Do Q`);
	}

	private sizeOf(block: ParagraphBlock): number {
		const base = this.options.fontSize;
		return block.role === "heading" ? base * HEADING_SCALE[block.level] : base;
	}

	private textBlock(block: ParagraphBlock, inlines: (Inline | PlacedImage)[], size: number, below: number): void {
		const base = this.options.fontSize;
		const heading = block.role === "heading";
		const lead = size * (heading ? 1.25 : block.role === "pre" ? 1.25 : 1.4);
		const step = base * 1.6;
		const indent = Math.min(block.indent * step, this.contentWidth * 0.4);
		const right = block.quote ? Math.min(step, this.contentWidth * 0.1) : 0;
		const width = this.contentWidth - indent - right;
		const firstIndent = block.firstLine && block.align === "start" ? base * 1.4 : 0;
		const units = this.units(inlines, size, block.role === "pre");
		if (units.length === 0) return;
		const lines = breakLines(units, width, firstIndent, (unit, room) => this.splitUnit(unit, room));

		if (heading) this.gap = Math.max(this.gap, this.filled ? size * 1.1 : 0);
		else if (this.tight && !block.tight && this.filled) this.gap = Math.max(this.gap, base * 0.6);
		this.tight = block.tight;
		// A heading moves to the next page unless two lines of text, or the picture that follows, fit below it.
		if (heading && this.filled) {
			const own = lines.length * lead + size * 0.5;
			const page = this.bottom - this.options.margin;
			const wanted = own + (below + base > page - own ? 0 : below + base);
			if (this.room() < Math.max(wanted, own + base * 2.8)) this.finishPage();
		}
		if (heading) {
			this.ensure(lead);
			const title = inlines.map((i) => ("type" in i && i.type === "text" ? i.text : " ")).join("").replace(/\s+/g, " ").trim();
			this.headings.push({ title, level: block.level, at: { page: this.pages.length, y: this.options.pageHeight - this.y } });
		}

		const left = this.options.margin + indent;
		for (let i = 0; i < lines.length; ) {
			let fit = Math.floor((this.room() + 0.01) / lead);
			const rest = lines.length - i;
			if (this.filled && rest > 2 && fit < rest) {
				if (i === 0 && fit === 1) fit = 0;
				else if (rest - fit === 1 && fit > 2) fit--;
			}
			if (fit <= 0) {
				if (this.filled) this.finishPage();
				fit = Math.max(1, Math.floor((this.room() + 0.01) / lead));
			}
			for (const line of lines.slice(i, i + fit)) {
				this.ensure(lead);
				this.settleAnchors(line.units.flatMap((u) => u.anchors));
				const baseline = this.y + lead * 0.5 + size * 0.3;
				if (i === 0 && block.marker && line === lines[0]) {
					const segs = this.textSegs(block.marker, { bold: false, italic: false, mono: false, script: 0 }, size);
					const markerWidth = segs.reduce((sum, s) => sum + s.width, 0);
					this.drawSegs(segs, left - base * 0.45 - markerWidth, baseline);
				}
				this.drawLine(line, left + (line === lines[0] ? firstIndent : 0), width - (line === lines[0] ? firstIndent : 0), baseline, block.align);
				this.y += lead;
			}
			i += fit;
			if (i < lines.length) this.finishPage();
		}
		this.gap = heading ? size * 0.45 : block.firstLine ? 0 : base * (block.tight ? 0.2 : 0.6);
	}

	/* ---------------------------------------------------------------- */
	/* Tables                                                            */
	/* ---------------------------------------------------------------- */

	private async table(block: TableBlock): Promise<void> {
		const size = this.options.fontSize * 0.88;
		const lead = size * 1.3;
		const padX = size * 0.4;
		const padY = size * 0.3;

		const rows = block.rows.map((row) => row.map((cell) => ({ ...cell, units: this.units(cell.inlines, size, false) })));
		const least = new Array<number>(block.columns).fill(size);
		const most = new Array<number>(block.columns).fill(size);
		for (const row of rows) {
			for (const cell of row) {
				let longest = 0;
				let full = 0;
				let widest = 0;
				for (const unit of cell.units) {
					longest = Math.max(longest, unit.width);
					full = (unit.hard ? 0 : full) + unit.width + (unit.space?.width ?? 0);
					widest = Math.max(widest, full);
				}
				for (let c = cell.column; c < Math.min(block.columns, cell.column + cell.span); c++) {
					least[c] = Math.max(least[c], longest / cell.span + 2 * padX);
					most[c] = Math.max(most[c], widest / cell.span + 2 * padX + 0.1);
				}
			}
		}
		const widths = shareWidths(least, most, this.contentWidth);
		const starts = widths.map((_, i) => widths.slice(0, i).reduce((a, b) => a + b, 0));
		const total = widths.reduce((a, b) => a + b, 0);
		const x0 = this.options.margin;

		this.gap = Math.max(this.gap, this.options.fontSize * 0.6);
		const line = () => {
			const y = this.options.pageHeight - this.y;
			this.ops.push(`0.7 G 0.5 w ${n(x0)} ${n(y)} m ${n(x0 + total)} ${n(y)} l S 0 G`);
		};
		let top = true;
		for (const row of rows) {
			const cells = row.map((cell) => {
				const width = widths.slice(cell.column, cell.column + cell.span).reduce((a, b) => a + b, 0) - 2 * padX;
				return { x: x0 + (starts[cell.column] ?? 0) + padX, width, lines: breakLines(cell.units, width, 0, (u, room) => this.splitUnit(u, room)) };
			});
			const count = Math.max(1, ...cells.map((c) => c.lines.length));
			const page = this.bottom - this.options.margin;
			if (this.filled && this.room() < count * lead + 2 * padY && count * lead + 2 * padY <= page) {
				this.finishPage();
				top = true;
			}
			// A row taller than the page continues on the next one.
			for (let from = 0; from < count; ) {
				if (this.filled && this.room() < lead + 2 * padY) {
					this.finishPage();
					top = true;
				}
				this.ensure(lead);
				this.settleAnchors();
				if (top) line();
				top = false;
				const fit = Math.max(1, Math.min(count - from, Math.floor((this.room() - 2 * padY + 0.01) / lead)));
				for (const cell of cells) {
					cell.lines.slice(from, from + fit).forEach((l, i) => {
						this.settleAnchors(l.units.flatMap((u) => u.anchors));
						this.drawLine({ ...l, end: true }, cell.x, cell.width, this.y + padY + i * lead + lead * 0.5 + size * 0.3, "start");
					});
				}
				this.y += fit * lead + 2 * padY;
				line();
				from += fit;
			}
		}
		this.gap = this.options.fontSize * 0.8;
	}

	/* ---------------------------------------------------------------- */
	/* Text                                                              */
	/* ---------------------------------------------------------------- */

	private textSegs(text: string, style: { bold: boolean; italic: boolean; mono: boolean; script: number; href?: string }, size: number): TextSeg[] {
		const small = style.script !== 0;
		const actual = size * (small ? 0.68 : 1) * (style.mono ? 0.88 : 1);
		const rise = style.script === 1 ? size * 0.34 : style.script === -1 ? -size * 0.14 : 0;
		return this.fonts.runs(text, style.bold, style.italic, style.mono).map((run) => ({
			kind: "text",
			face: run.face,
			points: run.codePoints,
			size: actual,
			rise,
			width: widthOf(run.face, run.codePoints, actual),
			href: style.href,
		}));
	}

	/** Cuts inline content into units and notes where lines may break. */
	private units(inlines: (Inline | PlacedImage)[], size: number, pre: boolean): Unit[] {
		const units: Unit[] = [];
		let space: TextSeg | null = null;
		let mayBreak = true;
		let hard = false;
		let anchors: string[] = [];
		const append = (segs: Seg[]) => {
			const width = segs.reduce((sum, s) => sum + s.width, 0);
			const last = units[units.length - 1];
			if (!last || space || mayBreak || hard) {
				units.push({ segs, width, space: hard ? null : space, soft: false, hard, anchors });
				anchors = [];
			} else {
				last.segs.push(...segs);
				last.width += width;
				if (anchors.length) last.anchors.push(...anchors);
				anchors = [];
			}
			space = null;
			mayBreak = false;
			hard = false;
		};
		for (const inline of inlines) {
			if (!("type" in inline)) {
				append([{ kind: "image", image: inline, width: inline.width * POINTS_PER_PIXEL, height: inline.height * POINTS_PER_PIXEL }]);
				continue;
			}
			if (inline.type === "anchor") {
				anchors.push(inline.id);
				continue;
			}
			if (inline.type === "break") {
				// Two breaks in a row leave an empty line.
				if (hard) append([]);
				hard = true;
				continue;
			}
			if (inline.type !== "text") continue;
			let text = normalizeText(inline.text);
			if (pre) text = text.replace(/ /g, "\u00a0");
			for (const token of text.split(/( +)/)) {
				if (!token) continue;
				if (token[0] === " ") {
					if (units.length > 0 && !hard) space = this.textSegs(" ", { ...inline, script: 0 }, size)[0];
					continue;
				}
				const pieces = splitAtBreaks(token);
				pieces.forEach((piece, i) => {
					if (i > 0) mayBreak = true;
					if (piece.text) append(this.textSegs(piece.text, inline, size));
					if (piece.soft && units.length) units[units.length - 1].soft = true;
				});
			}
		}
		if (anchors.length) {
			if (units.length) units[units.length - 1].anchors.push(...anchors);
			else this.pendingAnchors.push(...anchors.map((id) => `${this.chapter}#${id}`));
		}
		return units;
	}

	/** Splits a unit that is wider than a whole line, such as a long web address. */
	private splitUnit(unit: Unit, room: number): [Unit, Unit] | null {
		const head: Seg[] = [];
		let used = 0;
		for (let i = 0; i < unit.segs.length; i++) {
			const seg = unit.segs[i];
			if (used + seg.width <= room) {
				head.push(seg);
				used += seg.width;
				continue;
			}
			let cut = 0;
			if (seg.kind === "text") {
				let width = 0;
				while (cut < seg.points.length) {
					const next = (seg.face.width(seg.points[cut]) * seg.size) / 1000;
					if (used + width + next > room) break;
					width += next;
					cut++;
				}
				// Always move forward, even on a line narrower than one letter.
				if (cut === 0 && head.length === 0) cut = 1;
				if (cut > 0) {
					const points = seg.points.slice(0, cut);
					head.push({ ...seg, points, width: widthOf(seg.face, points, seg.size) });
				}
			} else if (head.length === 0) return null;
			const tail: Seg[] = [];
			if (seg.kind === "text") {
				const points = seg.points.slice(cut);
				if (points.length) tail.push({ ...seg, points, width: widthOf(seg.face, points, seg.size) });
			} else tail.push(seg);
			tail.push(...unit.segs.slice(i + 1));
			if (tail.length === 0) return null;
			const sum = (list: Seg[]) => list.reduce((total, s) => total + s.width, 0);
			return [
				{ ...unit, segs: head, width: sum(head), soft: false },
				{ segs: tail, width: sum(tail), space: null, soft: unit.soft, hard: false, anchors: [] },
			];
		}
		return null;
	}

	private drawLine(line: Line, left: number, width: number, baseline: number, align: Align): void {
		const segs: Seg[] = [];
		let spaces = 0;
		line.units.forEach((unit, i) => {
			if (i > 0 && unit.space) {
				segs.push(unit.space);
				spaces++;
			}
			segs.push(...unit.segs);
		});
		if (line.hyphen) {
			const last = [...segs].reverse().find((s): s is TextSeg => s.kind === "text");
			if (last?.face instanceof ShapedFace) segs.push(...this.textSegs("-", { bold: false, italic: false, mono: false, script: 0 }, last.size));
			else if (last) segs.push({ ...last, points: [0x2d], width: widthOf(last.face, [0x2d], last.size) });
		}
		const free = width - line.width;
		let stretch = 0;
		if (this.options.justify && align === "start" && !line.end && spaces > 0) {
			stretch = free / spaces;
			// A line with very few words looks better ragged than torn apart.
			if (stretch > this.options.fontSize * 0.5 || stretch < 0) stretch = 0;
		}
		const x = left + (align === "center" ? free / 2 : align === "end" ? free : 0);
		this.drawSegs(segs, x, baseline, stretch, line.units);
	}

	/** Writes text operators. `baseline` is measured down from the top of the page. */
	private drawSegs(segs: Seg[], x: number, baseline: number, stretch = 0, units: Unit[] = []): void {
		const yPdf = this.options.pageHeight - baseline;
		const spaces = new Set<Seg>(units.map((u) => u.space).filter(Boolean));
		let open = false;
		let state = "";
		let show = "";
		let hex = "";
		let colored = false;
		let link: { href: string; from: number; size: number } | null = null;
		const flushShow = () => {
			if (hex) show += `<${hex}>`;
			if (show) this.ops.push(`[${show}] TJ`);
			hex = "";
			show = "";
		};
		const close = () => {
			flushShow();
			if (open) this.ops.push("ET");
			open = false;
			state = "";
		};
		const endLink = (to: number) => {
			if (link && to > link.from) {
				this.links.push({ page: this.pages.length, href: link.href, rect: [link.from, yPdf - link.size * 0.25, to, yPdf + link.size * 0.85] });
			}
			link = null;
		};
		for (const seg of segs) {
			if (seg.kind === "image") {
				close();
				endLink(x);
				this.drawImage(seg.image, x, yPdf - seg.height * 0.15, seg.width, seg.height);
				x += seg.width;
				continue;
			}
			if (link && link.href !== seg.href) endLink(x);
			if (seg.href && !link) link = { href: seg.href, from: x, size: seg.size };
			if (!open) {
				this.ops.push("BT", `1 0 0 1 ${n(x)} ${n(yPdf)} Tm`);
				open = true;
			}
			const blue = Boolean(seg.href && !seg.href.startsWith("#"));
			const next = `/${seg.face.name} ${n(seg.size)} Tf ${n(seg.rise)} Ts`;
			if (next !== state || blue !== colored) {
				flushShow();
				if (blue !== colored) this.ops.push(blue ? "0.05 0.25 0.6 rg" : "0 g");
				if (next !== state) this.ops.push(next);
				state = next;
				colored = blue;
			}
			this.usedFonts.add(seg.face.name);
			this.pageFonts.add(seg.face.name);
			if (seg.face instanceof ShapedFace) {
				flushShow();
				this.ops.push(...shapedOps(seg.face, seg.points, seg.size, seg.rise));
			} else for (const point of seg.points) hex += seg.face.code(point);
			x += seg.width;
			if (stretch && spaces.has(seg)) {
				show += `<${hex}>${n((-stretch * 1000) / seg.size)}`;
				hex = "";
				x += stretch;
			}
		}
		endLink(x);
		close();
		if (colored) this.ops.push("0 g");
	}

	/* ---------------------------------------------------------------- */
	/* End of the book                                                   */
	/* ---------------------------------------------------------------- */

	/** Closes the last page, then writes links, outline and fonts. */
	finish(toc: TocEntry[]): { outlineEntries: number } {
		if (this.filled || this.pages.length === 0) this.finishPage();
		this.writeLinks();
		const entries = this.writeOutline(toc);
		this.fonts.write(this.pdf, this.lib, this.usedFonts);
		return { outlineEntries: entries };
	}

	private target(at: Destination) {
		const page = this.pages[Math.min(at.page, this.pages.length - 1)];
		return this.pdf.context.obj([page.ref, "XYZ", null, Math.round(at.y), null]);
	}

	private lookup(path: string, fragment: string): Destination | undefined {
		return (fragment ? this.destinations.get(`${path}#${fragment}`) : undefined) ?? this.destinations.get(`${path}#`);
	}

	private writeLinks(): void {
		const { context } = this.pdf;
		const { PDFName, PDFString } = this.lib;
		const perPage = new Map<number, PDFRef[]>();
		for (const area of this.links) {
			const common = { Type: "Annot", Subtype: "Link", Rect: area.rect.map((v) => Math.round(v * 100) / 100), Border: [0, 0, 0] };
			let ref: PDFRef;
			if (area.href.startsWith("#")) {
				const cut = area.href.lastIndexOf("#");
				const at = this.lookup(area.href.slice(1, cut), area.href.slice(cut + 1));
				if (!at) continue;
				ref = context.register(context.obj({ ...common, Dest: this.target(at) }));
			} else {
				const uri = area.href.replace(/[^\x21-\x7e]/g, (c) => encodeURIComponent(c)).replace(/[\\()]/g, (c) => `%${c.charCodeAt(0).toString(16)}`);
				ref = context.register(context.obj({ ...common, A: { Type: "Action", S: "URI", URI: PDFString.of(uri) } }));
			}
			const list = perPage.get(area.page) ?? [];
			list.push(ref);
			perPage.set(area.page, list);
		}
		for (const [index, refs] of perPage) this.pages[index]?.node.set(PDFName.of("Annots"), context.obj(refs));
	}

	private writeOutline(toc: TocEntry[]): number {
		interface Entry { title: string; at: Destination; children: Entry[] }
		const convert = (list: TocEntry[]): Entry[] =>
			list.flatMap((item) => {
				const children = convert(item.children);
				const at = (item.path ? this.lookup(item.path, item.fragment) : undefined) ?? children[0]?.at;
				if (!at || !item.title) return children;
				return [{ title: item.title, at, children }];
			});
		let entries = convert(toc);
		if (entries.length === 0) {
			entries = this.headings.filter((h) => h.level <= 2 && h.title).slice(0, 2000).map((h) => ({ title: h.title, at: h.at, children: [] }));
		}
		if (entries.length === 0) return 0;

		const { context } = this.pdf;
		const { PDFHexString, PDFName } = this.lib;
		let total = 0;
		const write = (list: Entry[], parent: PDFRef): PDFRef[] => {
			const refs = list.map(() => context.nextRef());
			list.forEach((entry, i) => {
				total++;
				const children = entry.children.length ? write(entry.children, refs[i]) : [];
				context.assign(
					refs[i],
					context.obj({
						Title: PDFHexString.fromText(entry.title),
						Parent: parent,
						Dest: this.target(entry.at),
						...(i > 0 ? { Prev: refs[i - 1] } : {}),
						...(i < list.length - 1 ? { Next: refs[i + 1] } : {}),
						...(children.length ? { First: children[0], Last: children[children.length - 1], Count: -children.length } : {}),
					}),
				);
			});
			return refs;
		};
		const root = context.nextRef();
		const top = write(entries, root);
		context.assign(root, context.obj({ Type: "Outlines", First: top[0], Last: top[top.length - 1], Count: top.length }));
		this.pdf.catalog.set(PDFName.of("Outlines"), root);
		this.pdf.catalog.set(PDFName.of("PageMode"), PDFName.of("UseOutlines"));
		return total;
	}
}

/** Cuts a word after hyphens and dashes, at soft hyphens and at zero-width spaces. */
export function splitAtBreaks(word: string): { text: string; soft: boolean }[] {
	const out: { text: string; soft: boolean }[] = [];
	let text = "";
	for (let i = 0; i < word.length; i++) {
		const c = word[i];
		if (c === "\u00ad" || c === "\u200b") {
			if (text) out.push({ text, soft: c === "\u00ad" });
			text = "";
			continue;
		}
		text += c;
		const next = word[i + 1];
		const dash = c === "\u2014" || c === "\u2013" || (c === "-" && text.length > 1);
		if (dash && next && /[\p{L}\p{N}"\u201c\u2018]/u.test(next)) {
			out.push({ text, soft: false });
			text = "";
		}
	}
	if (text || out.length === 0) out.push({ text, soft: false });
	return out;
}

/** Greedy line breaking. `split` cuts a unit that is wider than a full line. */
function breakLines(units: Unit[], width: number, firstIndent: number, split: (unit: Unit, room: number) => [Unit, Unit] | null): Line[] {
	const lines: Line[] = [];
	let current: Unit[] = [];
	let used = 0;
	const room = () => width - (lines.length === 0 ? firstIndent : 0);
	const close = (end: boolean) => {
		if (current.length === 0) return;
		const hyphen = !end && current[current.length - 1].soft;
		lines.push({ units: current, width: used, hyphen, end });
		current = [];
		used = 0;
	};
	const queue = [...units].reverse();
	while (queue.length > 0) {
		const unit = queue.pop();
		if (unit.hard) close(true);
		const gap = current.length > 0 ? (unit.space?.width ?? 0) : 0;
		if (used + gap + unit.width <= room() + 0.01) {
			current.push(unit);
			used += gap + unit.width;
			continue;
		}
		if (current.length > 0) close(false);
		if (unit.width <= room() + 0.01) {
			current.push({ ...unit, hard: false });
			used = unit.width;
			continue;
		}
		const parts = split(unit, room());
		if (!parts) {
			current.push(unit);
			used = unit.width;
			continue;
		}
		current.push(parts[0]);
		used = parts[0].width;
		close(false);
		queue.push(parts[1]);
	}
	close(true);
	return lines;
}

/** Column widths between the longest word and the full text of each column. */
export function shareWidths(least: number[], most: number[], available: number): number[] {
	const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
	if (sum(most) <= available) return most;
	const minimum = sum(least);
	if (minimum >= available) return least.map((w) => (w / minimum) * available);
	const wanted = sum(most) - minimum;
	return least.map((w, i) => w + ((most[i] - w) / wanted) * (available - minimum));
}
