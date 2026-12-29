/**
 * Turns one XHTML chapter into a flat list of blocks (paragraphs, headings,
 * tables, images, breaks) that the page layout can place without the DOM.
 */
import { resolvePath, fragmentOf } from "./archive";
import type { StyleProps, StyleSheet } from "./css";
import { attr, CDATA, childElements, descendants, ELEMENT, localName, TEXT, textOf } from "./dom";

export type Align = "start" | "center" | "end";

export interface TextRun {
	type: "text";
	text: string;
	bold: boolean;
	italic: boolean;
	mono: boolean;
	/** 1 superscript, -1 subscript. */
	script: 0 | 1 | -1;
	href?: string;
}

export interface ImageRef {
	type: "image";
	/** File inside the archive, or a key into `ChapterContent.svgs`. */
	path: string;
	alt: string;
	/** Share of the text width (0 to 1), when the book sets one. */
	share?: number;
	/** Width in CSS pixels, when the book sets one. */
	px?: number;
}

export type Inline = TextRun | ImageRef | { type: "break" } | { type: "anchor"; id: string };

export interface ParagraphBlock {
	type: "paragraph";
	role: "body" | "heading" | "pre";
	/** Heading level 1 to 6. */
	level: number;
	align: Align;
	/** Left indent in steps (lists and quotes). */
	indent: number;
	/** True inside a block quote: indented on the right as well. */
	quote: boolean;
	/** List marker drawn in front of the first line. */
	marker?: string;
	/** The book indents first lines instead of leaving space between paragraphs. */
	firstLine: boolean;
	/** Small gap below, for list items and lines of verse. */
	tight: boolean;
	inlines: Inline[];
}

export interface TableCell {
	inlines: Inline[];
	header: boolean;
	column: number;
	span: number;
}

export interface TableBlock {
	type: "table";
	columns: number;
	rows: TableCell[][];
}

export type Block = ParagraphBlock | TableBlock | { type: "rule" } | { type: "page-break" } | { type: "anchor"; id: string };

export interface ChapterContent {
	path: string;
	blocks: Block[];
	/** Drawings written directly in the page, keyed by the name used in `ImageRef.path`. */
	svgs: Map<string, string>;
	/** Audio, video, forms and embedded programs that have no printed form. */
	skippedMedia: number;
	/** Formulas (MathML) reduced to plain characters. */
	formulas: number;
}

const BLOCKS = new Set(
	"address article aside blockquote body caption center dd details dialog div dl dt fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hgroup hr li main nav ol p pre section summary table tbody td tfoot th thead tr ul".split(" "),
);
const SKIPPED = new Set("script style template head title meta link noscript rp param source track col colgroup".split(" "));
const MEDIA = new Set("audio video iframe object embed canvas input button select textarea applet".split(" "));
const MAX_DEPTH = 256;

interface Context {
	bold: boolean;
	italic: boolean;
	mono: boolean;
	upper: boolean;
	pre: boolean;
	script: 0 | 1 | -1;
	href?: string;
	role: "body" | "heading" | "pre";
	level: number;
	align: Align;
	indent: number;
	quote: boolean;
	firstLine: boolean;
	tight: boolean;
}

const ROMAN: [number, string][] = [[1000, "m"], [900, "cm"], [500, "d"], [400, "cd"], [100, "c"], [90, "xc"], [50, "l"], [40, "xl"], [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"]];

/** Number label of an ordered list item: decimal, letters or Roman numerals. */
export function listLabel(value: number, style: string): string {
	if (value > 0 && value < 4000 && /roman|^i$/i.test(style)) {
		let rest = value;
		let out = "";
		for (const [n, s] of ROMAN) while (rest >= n) {
			out += s;
			rest -= n;
		}
		return style === "I" || style === "upper-roman" ? out.toUpperCase() : out;
	}
	if (value > 0 && /alpha|latin|^a$/i.test(style)) {
		let rest = value;
		let out = "";
		while (rest > 0) {
			rest--;
			out = String.fromCharCode(97 + (rest % 26)) + out;
			rest = Math.floor(rest / 26);
		}
		return style === "A" || /^upper/.test(style) ? out.toUpperCase() : out;
	}
	return String(value);
}

function alignOf(value: string | undefined): Align | undefined {
	if (value === "center" || value === "-webkit-center") return "center";
	if (value === "right" || value === "end") return "end";
	if (value === "left" || value === "start" || value === "justify") return "start";
	return undefined;
}

class ChapterReader {
	readonly blocks: Block[] = [];
	skippedMedia = 0;
	formulas = 0;
	private line: Inline[] = [];
	private lineContext: Context | null = null;
	private marker: string | undefined;

	constructor(
		private readonly path: string,
		private readonly styles: StyleSheet,
		/** Shared with the readers of table cells, so every drawing gets its own key. */
		readonly svgs = new Map<string, string>(),
	) {}

	/** Ends the current paragraph and stores it if it holds anything. */
	flush(): void {
		const context = this.lineContext;
		const inlines = context ? tidyInlines(this.line, context.pre) : [];
		this.line = [];
		this.lineContext = null;
		if (!context) return;
		if (!inlines.some((i) => i.type === "text" || i.type === "image")) {
			for (const i of inlines) if (i.type === "anchor") this.blocks.push(i);
			return;
		}
		this.blocks.push({
			type: "paragraph",
			role: context.role,
			level: context.level,
			align: context.align,
			indent: context.indent,
			quote: context.quote,
			marker: this.marker,
			firstLine: context.firstLine,
			tight: context.tight,
			inlines,
		});
		this.marker = undefined;
	}

	private push(inline: Inline, context: Context): void {
		this.lineContext ??= context;
		this.line.push(inline);
	}

	private anchor(el: Element): void {
		const id = el.getAttribute("id") || (localName(el) === "a" ? el.getAttribute("name") : "");
		if (!id) return;
		if (this.lineContext) this.line.push({ type: "anchor", id });
		else this.blocks.push({ type: "anchor", id });
	}

	private image(el: Element, href: string, context: Context, props: StyleProps): void {
		if (!href) return;
		// Pictures on the web are never fetched; the unusable path makes them count as missing.
		const path = resolvePath(this.path, href) || `missing:${href.slice(0, 200)}`;
		const ref: ImageRef = { type: "image", path, alt: attr(el, "alt") };
		const width = props.width || el.getAttribute("width") || "";
		const size = Number.parseFloat(width);
		if (size > 0) {
			if (width.endsWith("%")) ref.share = Math.min(1, size / 100);
			else if (/^[\d.]+(px)?$/.test(width)) ref.px = size;
		}
		this.push(ref, context);
	}

	readBody(body: Element, base: Context): void {
		this.anchor(body);
		this.walk(body, this.contextFor("body", body, base, this.styles.propsFor(body)), 0);
		this.flush();
	}

	walk(node: Node, context: Context, depth: number): void {
		for (let child = node.firstChild; child; child = child.nextSibling) {
			if (child.nodeType === TEXT || child.nodeType === CDATA) this.text(child.nodeValue ?? "", context);
			else if (child.nodeType === ELEMENT) this.element(child as Element, context, depth);
		}
	}

	private text(raw: string, context: Context): void {
		if (!raw) return;
		// Spaces between blocks do not start a paragraph.
		if (!this.lineContext && !context.pre && !/[^\s]/.test(raw)) return;
		const text = context.upper ? raw.toUpperCase() : raw;
		const { bold, italic, mono, script, href } = context;
		this.push({ type: "text", text, bold, italic, mono, script, href }, context);
	}

	private element(el: Element, outer: Context, depth: number): void {
		const tag = localName(el);
		if (SKIPPED.has(tag)) return;
		if (depth > MAX_DEPTH) {
			this.text(` ${textOf(el)} `, outer);
			return;
		}
		if (MEDIA.has(tag)) {
			this.skippedMedia++;
			return;
		}
		const props = this.styles.propsFor(el);
		if (props.display === "none" || el.hasAttribute("hidden")) return;

		if (tag === "br") {
			this.push({ type: "break" }, outer);
			return;
		}
		if (tag === "img") {
			this.anchor(el);
			this.image(el, attr(el, "src"), outer, props);
			return;
		}
		if (tag === "svg") {
			this.anchor(el);
			this.drawing(el, outer, props);
			return;
		}
		if (tag === "math") {
			this.formulas++;
			this.text(attr(el, "alttext") || textOf(el), outer);
			return;
		}
		if (tag === "rt") return;

		const context = this.contextFor(tag, el, outer, props);
		const block = BLOCKS.has(tag) || props.display === "block" || props.display === "list-item";
		if (!block) {
			this.anchor(el);
			// Floated notes and line numbers sit apart from the text on screen; a large first letter belongs to its word.
			const apart = (props.float === "left" || props.float === "right") && !/^["'\u2018\u201c\u00ab]?\p{L}$/u.test(textOf(el));
			if (apart) this.text(" ", outer);
			this.walk(el, context, depth + 1);
			if (apart) this.text(" ", outer);
			return;
		}

		this.flush();
		if (breaks(props["page-break-before"]) || breaks(props["break-before"])) this.blocks.push({ type: "page-break" });
		this.anchor(el);
		if (tag === "hr") this.blocks.push({ type: "rule" });
		else if (tag === "table") this.table(el, context, depth);
		else if (tag === "ol" || tag === "ul") this.list(el, context, props, depth);
		else this.walk(el, context, depth + 1);
		this.flush();
		if (breaks(props["page-break-after"]) || breaks(props["break-after"])) this.blocks.push({ type: "page-break" });
	}

	private contextFor(tag: string, el: Element, outer: Context, props: StyleProps): Context {
		const c: Context = { ...outer };
		if (tag === "b" || tag === "strong" || tag === "th" || tag === "dt" || tag === "caption") c.bold = true;
		if (tag === "i" || tag === "em" || tag === "cite" || tag === "dfn" || tag === "var") c.italic = true;
		if (tag === "code" || tag === "kbd" || tag === "samp" || tag === "tt" || tag === "pre") c.mono = true;
		if (tag === "sup") c.script = 1;
		if (tag === "sub") c.script = -1;
		if (tag === "a") {
			const href = attr(el, "href");
			if (href) c.href = this.link(href);
		}
		const heading = /^h([1-6])$/.exec(tag);
		if (heading) {
			c.role = "heading";
			c.level = Number(heading[1]);
			c.bold = true;
			c.firstLine = false;
			c.tight = false;
		}
		if (tag === "pre") {
			c.role = "pre";
			c.pre = true;
			c.firstLine = false;
		}
		if (tag === "blockquote") {
			c.indent++;
			c.quote = true;
		}
		if (tag === "dd") c.indent++;
		if (tag === "center" || tag === "figure" || tag === "figcaption" || tag === "caption") c.align = "center";

		const style = props["font-style"];
		if (style) c.italic = style.startsWith("italic") || style.startsWith("oblique");
		const weight = props["font-weight"];
		if (weight) c.bold = weight === "bold" || weight === "bolder" || Number(weight) >= 600;
		if (props["font-family"] && /mono|courier|consolas/.test(props["font-family"])) c.mono = true;
		if (props["text-transform"]) c.upper = props["text-transform"] === "uppercase";
		if (props["vertical-align"] === "super") c.script = 1;
		else if (props["vertical-align"] === "sub") c.script = -1;
		if (props["white-space"]) c.pre = props["white-space"].startsWith("pre") && props["white-space"] !== "pre-line";
		const align = alignOf(props["text-align"]) ?? alignOf((el.getAttribute("align") ?? "").toLowerCase());
		if (align) c.align = align;
		if (props["text-indent"]) c.firstLine = Number.parseFloat(props["text-indent"]) > 0 && c.role === "body";
		return c;
	}

	private link(href: string): string | undefined {
		if (/^(https?|mailto):/i.test(href)) return href;
		const path = resolvePath(this.path, href);
		return path === null ? undefined : `#${path}#${fragmentOf(href)}`;
	}

	private list(el: Element, context: Context, props: StyleProps, depth: number): void {
		const css = props["list-style-type"] ?? props["list-style"] ?? "";
		const plain = /\bnone\b/.test(css);
		const ordered = localName(el) === "ol";
		const kind = el.getAttribute("type") || css;
		let value = Number.parseInt(el.getAttribute("start") ?? "", 10);
		if (!Number.isFinite(value)) value = 1;
		const inner: Context = { ...context, indent: context.indent + 1, tight: true, firstLine: false };
		for (let child = el.firstChild; child; child = child.nextSibling) {
			if (child.nodeType !== ELEMENT) continue;
			const item = child as Element;
			if (localName(item) !== "li") {
				this.element(item, inner, depth + 1);
				continue;
			}
			const own = Number.parseInt(item.getAttribute("value") ?? "", 10);
			if (Number.isFinite(own)) value = own;
			this.flush();
			if (!plain) this.marker = ordered ? `${listLabel(value, kind)}.` : context.indent % 2 === 0 ? "\u2022" : "\u2013";
			this.element(item, inner, depth + 1);
			this.marker = undefined;
			value++;
		}
	}

	private table(el: Element, context: Context, depth: number): void {
		const caption = childElements(el, "caption")[0];
		if (caption) this.element(caption, context, depth + 1);
		this.flush();

		const rowEls: Element[] = [];
		for (const part of childElements(el)) {
			if (localName(part) === "tr") rowEls.push(part);
			else if (localName(part) !== "caption") rowEls.push(...childElements(part, "tr"));
		}
		const isLayout = descendants(el, "table").length > 0 || descendants(el, "img").length > 0 || descendants(el, "svg").length > 0;
		const rows: TableCell[][] = [];
		const busy: number[] = [];
		let columns = 0;
		for (const tr of rowEls) {
			const cells: TableCell[] = [];
			let column = 0;
			for (const cell of childElements(tr)) {
				if (localName(cell) !== "td" && localName(cell) !== "th") continue;
				while (busy[column] > 0) column++;
				const span = Math.min(50, Math.max(1, Number.parseInt(cell.getAttribute("colspan") ?? "1", 10) || 1));
				const down = Math.min(500, Math.max(1, Number.parseInt(cell.getAttribute("rowspan") ?? "1", 10) || 1));
				for (let i = 0; i < span; i++) busy[column + i] = down;
				const header = localName(cell) === "th";
				cells.push({ header, column, span, inlines: isLayout ? [] : this.cellInlines(cell, { ...context, bold: context.bold || header }, depth) });
				column += span;
			}
			for (let i = 0; i < busy.length; i++) if (busy[i] > 0) busy[i]--;
			columns = Math.max(columns, column);
			rows.push(cells);
		}
		// Tables that hold pictures, other tables or a single column are page layout, not data.
		if (isLayout || columns < 2 || columns > 12) {
			for (const tr of rowEls) {
				for (const cell of childElements(tr)) {
					this.walk(cell, context, depth + 1);
					this.flush();
				}
			}
			return;
		}
		this.blocks.push({ type: "table", columns, rows: rows.filter((r) => r.length > 0) });
	}

	/** Reads a cell as one paragraph; inner blocks become line breaks. */
	private cellInlines(cell: Element, context: Context, depth: number): Inline[] {
		const reader = new ChapterReader(this.path, this.styles, this.svgs);
		reader.walk(cell, { ...context, indent: 0 }, depth + 1);
		reader.flush();
		this.skippedMedia += reader.skippedMedia;
		this.formulas += reader.formulas;
		const out: Inline[] = [];
		let lines = 0;
		for (const block of reader.blocks) {
			if (block.type === "anchor") out.push(block);
			if (block.type !== "paragraph") continue;
			if (lines++ > 0) out.push({ type: "break" });
			if (block.marker) out.push({ type: "text", text: `${block.marker} `, bold: false, italic: false, mono: false, script: 0 });
			out.push(...block.inlines);
		}
		return out;
	}

	private drawing(el: Element, context: Context, props: StyleProps): void {
		// Covers are often one bitmap wrapped in SVG so that it fills the screen.
		const images = descendants(el, "image");
		const shapes = ["path", "rect", "circle", "ellipse", "line", "polyline", "polygon", "text"].some((n) => descendants(el, n).length > 0);
		if (images.length > 0 && !shapes) {
			for (const image of images) this.image(image, attr(image, "href"), context, {});
			return;
		}
		const source = serialize(el);
		if (!source) return;
		const key = `svg:${this.path}:${this.svgs.size}`;
		this.svgs.set(key, source);
		const size = Number.parseFloat(props.width || "");
		this.push({ type: "image", path: key, alt: textOf(descendants(el, "title")[0]), share: props.width?.endsWith("%") && size > 0 ? Math.min(1, size / 100) : undefined }, context);
	}
}

function breaks(value: string | undefined): boolean {
	return value === "always" || value === "page" || value === "left" || value === "right" || value === "recto" || value === "verso";
}

function serialize(el: Element): string {
	if (typeof XMLSerializer === "undefined") return "";
	return new XMLSerializer().serializeToString(el);
}

/** Merges neighbouring runs and collapses white space the way a browser does. */
export function tidyInlines(inlines: Inline[], pre: boolean): Inline[] {
	const out: Inline[] = [];
	let space = true;
	for (const item of inlines) {
		if (item.type !== "text") {
			if (item.type === "break") {
				trimEnd(out);
				space = true;
			} else if (item.type === "image") space = false;
			out.push(item);
			continue;
		}
		if (pre) {
			const lines = item.text.replace(/\r\n?/g, "\n").replace(/\t/g, "    ").split("\n");
			lines.forEach((text, i) => {
				if (i > 0) out.push({ type: "break" });
				if (text) out.push({ ...item, text });
			});
			continue;
		}
		let text = item.text.replace(/[ \t\r\n\f]+/g, " ");
		if (space) text = text.replace(/^ /, "");
		if (!text) continue;
		space = text.endsWith(" ");
		const last = out[out.length - 1];
		if (last?.type === "text" && last.bold === item.bold && last.italic === item.italic && last.mono === item.mono && last.script === item.script && last.href === item.href) {
			last.text += text;
		} else out.push({ ...item, text });
	}
	if (pre) {
		while (out.length && out[out.length - 1].type === "break") out.pop();
		while (out.length && out[0].type === "break") out.shift();
	} else trimEnd(out);
	return out;
}

function trimEnd(list: Inline[]): void {
	const last = list[list.length - 1];
	if (last?.type !== "text") return;
	last.text = last.text.replace(/ $/, "");
	if (!last.text) list.pop();
}

/** Reads the body of a parsed chapter. */
export function readChapter(body: Element, path: string, styles: StyleSheet): ChapterContent {
	const reader = new ChapterReader(path, styles);
	const base: Context = {
		bold: false,
		italic: false,
		mono: false,
		upper: false,
		pre: false,
		script: 0,
		role: "body",
		level: 0,
		align: "start",
		indent: 0,
		quote: false,
		firstLine: false,
		tight: false,
	};
	reader.readBody(body, base);
	return { path, blocks: reader.blocks, svgs: reader.svgs, skippedMedia: reader.skippedMedia, formulas: reader.formulas };
}
