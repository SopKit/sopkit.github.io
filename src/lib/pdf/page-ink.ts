/**
 * Writes text, shapes and pictures into PDF pages. Text is real text that can
 * be searched and copied: Liberation Sans for Latin, Greek and Cyrillic, Noto
 * Sans for Indian scripts and Courier for code. Scripts that these fonts lack are drawn as small pictures
 * with the fonts of the visitor's device.
 */
import type { PDFDocument, PDFName, PDFRef } from "pdf-lib";
import { baseLetter, isAccentMark, normalizeText, reportCharacters, winAnsiByte } from "../epub/characters";
import { type FaceRun, type FontFiles, FontSet, drawable } from "../epub/fonts";
import { ShapedFace, shapedOps } from "../epub/indic";
import { RUPEE, RUPEE_CODE, RUPEE_WIDTH, rupeeFont } from "../spreadsheet/rupee";
import type { TextPainter } from "../spreadsheet/sheet-pdf";

export interface InkStyle {
	size: number;
	bold?: boolean;
	italic?: boolean;
	mono?: boolean;
	/** Times in place of Liberation Sans, for letters that Times has. */
	serif?: boolean;
	/** Extra space after each letter, in points. */
	spacing?: number;
	/** Six hex digits. */
	colour: string;
	underline?: boolean;
	strike?: boolean;
	/** Letter width against the normal width, to match a narrower or wider font. */
	stretch?: number;
	alpha?: number;
}

export interface Drawn {
	ref: PDFRef;
	width: number;
	height: number;
}

type Lib = typeof import("pdf-lib");

export const f = (value: number) => (Math.round(value * 1000) / 1000).toString();
export const rgb = (hex: string) => [0, 2, 4].map((at) => f(Number.parseInt(hex.slice(at, at + 2), 16) / 255 || 0)).join(" ");

const INDIC = /[\u0900-\u0d7f]/;

/** Characters that must be drawn one by one because their script has no spaces. */
const NO_SPACES = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\u3000-\u303f\uff00-\uffef]/u;

export class PageInk {
	ops: string[] = [];
	private readonly used = new Set<string>();
	private fontsOnPage = new Set<string>();
	private readonly rupees = new Map<string, PDFRef>();
	private resources = new Map<string, Map<string, PDFRef>>();
	private readonly states = new Map<number, PDFRef>();
	private readonly pictures = new Map<string, { drawn: Drawn; ascent: number; offset: number } | null>();
	private readonly names = new Map<PDFRef, string>();
	private readonly widths = new Map<string, Map<string, number>>();
	private readonly covered = new Map<string, boolean>();
	private readonly canDraw: (codePoint: number) => boolean;
	/** Characters that were drawn as pictures or not at all, with how often. */
	readonly missing = new Map<number, number>();

	private constructor(
		readonly pdf: PDFDocument,
		readonly lib: Lib,
		private readonly fonts: FontSet,
		private readonly times: FontSet,
		files: FontFiles,
		private readonly painter: TextPainter | null,
	) {
		this.canDraw = drawable(files);
	}

	static async create(pdf: PDFDocument, lib: Lib, files: FontFiles, painter: TextPainter | null): Promise<PageInk> {
		return new PageInk(pdf, lib, await FontSet.create(pdf, lib, "sans", files), await FontSet.create(pdf, lib, "serif", null), files, painter);
	}

	/** False when the embedded font lacks a character, so that the word has to be painted. */
	covers(char: string): boolean {
		let ok = this.covered.get(char);
		if (ok === undefined) {
			const c = char.codePointAt(0) ?? 0;
			const base = baseLetter(c);
			ok = c < 33 || c === 0xa0 || c === RUPEE || this.canDraw(c) || isAccentMark(c) || (base !== 0 && this.canDraw(base));
			this.covered.set(char, ok);
		}
		return ok;
	}

	needsPicture(text: string): boolean {
		return this.painter !== null && /[^\x20-\x7e\xa0-\xff]/.test(text) && this.lacking(text).length > 0;
	}

	private lacking(text: string): string[] {
		return Array.from(normalizeText(text)).filter((char) => !this.covers(char));
	}

	private count(text: string): void {
		for (const char of this.lacking(text)) {
			const code = char.codePointAt(0) ?? 0;
			this.missing.set(code, (this.missing.get(code) ?? 0) + 1);
		}
	}

	/** Splits text into words and spaces; Chinese and Japanese characters stand alone so that lines can break between them. */
	static words(text: string): string[] {
		return (text.match(/\s+|\S+/g) ?? []).flatMap((word) => (NO_SPACES.test(word) ? (word.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\u3000-\u303f\uff00-\uffef]|[^\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\u3000-\u303f\uff00-\uffef]+/gu) ?? [word]) : [word]));
	}

	private cellFont(style: InkStyle) {
		return { size: style.size, bold: Boolean(style.bold), italic: Boolean(style.italic), underline: false, colour: style.colour };
	}

	/** Picks fonts word by word, so that one Polish or Greek word does not change the whole line. */
	private runs(text: string, style: InkStyle): FaceRun[] {
		const out: FaceRun[] = [];
		for (const word of text.match(/\s*\S+|\s+$/g) ?? []) {
			const plain = style.serif && !style.mono && Array.from(word).every((char) => winAnsiByte(char.codePointAt(0) ?? 0) > 0);
			for (const run of (plain ? this.times : this.fonts).runs(word, Boolean(style.bold), Boolean(style.italic), Boolean(style.mono))) {
				const last = out[out.length - 1];
				if (last?.face === run.face) last.codePoints.push(...run.codePoints);
				else out.push({ face: run.face, codePoints: [...run.codePoints] });
			}
		}
		return out;
	}

	width(text: string, style: InkStyle): number {
		const extra = style.spacing ? style.spacing * Array.from(text).length : 0;
		if (this.painter && this.needsPicture(text)) return this.painter.width(text, this.cellFont(style)) * (style.stretch ?? 1) + extra;
		const key = `${style.bold ? "b" : ""}${style.italic ? "i" : ""}${style.mono ? "m" : ""}${style.serif ? "s" : ""}`;
		let known = this.widths.get(key);
		if (!known) this.widths.set(key, (known = new Map()));
		const widthOf = (part: string) => this.runs(part, style).reduce((sum, run) => sum + run.codePoints.reduce((w, c) => w + run.face.width(c), 0), 0);
		let total = 0;
		// Letters of Indian scripts join, so a word is measured as a whole.
		const plain = normalizeText(text);
		for (const char of INDIC.test(plain) ? plain.split(/(\u20b9|\s+)/).filter(Boolean) : plain) {
			let width = known.get(char);
			if (width === undefined) {
				width = char.codePointAt(0) === RUPEE ? RUPEE_WIDTH : widthOf(char);
				known.set(char, width);
			}
			total += width;
		}
		return (total * style.size * (style.stretch ?? 1)) / 1000 + extra;
	}

	startPage(): void {
		this.ops = [];
		this.fontsOnPage = new Set();
		this.resources = new Map();
	}

	/** Registers something on the page and returns the name to use it by. */
	use(kind: "XObject" | "ExtGState" | "Shading", ref: PDFRef): string {
		let name = this.names.get(ref);
		if (!name) this.names.set(ref, (name = `${kind[0]}${this.names.size}`));
		const group = this.resources.get(kind) ?? new Map<string, PDFRef>();
		this.resources.set(kind, group);
		group.set(name, ref);
		return name;
	}

	opacity(alpha: number): void {
		const key = Math.round(alpha * 100) / 100;
		let ref = this.states.get(key);
		if (!ref) this.states.set(key, (ref = this.pdf.context.register(this.pdf.context.obj({ Type: "ExtGState", ca: key, CA: key }))));
		this.ops.push(`/${this.use("ExtGState", ref)} gs`);
	}

	/** Draws one line of text with its base line at y. Returns its width. */
	text(value: string, x: number, y: number, style: InkStyle): number {
		const width = this.width(value, style);
		if (!value.trim()) return width;
		const faded = style.alpha !== undefined && style.alpha < 1;
		this.ops.push("q");
		if (faded) this.opacity(style.alpha as number);
		this.ops.push(`${rgb(style.colour)} rg`);
		if (this.needsPicture(value)) this.paint(value, x, y, style);
		else {
			this.count(value);
			const parts: string[] = [];
			const stretch = style.stretch ?? 1;
			const spaced = style.spacing ? `${f(style.spacing / stretch)} Tc` : "";
			for (const [index, piece] of normalizeText(value).split(String.fromCodePoint(RUPEE)).entries()) {
				if (index) {
					const name = style.bold ? "Rb" : "R";
					if (!this.rupees.has(name)) this.rupees.set(name, rupeeFont(this.pdf, Boolean(style.bold)));
					this.fontsOnPage.add(name);
					parts.push(`/${name} ${f(style.size)} Tf <${RUPEE_CODE}> Tj`);
				}
				for (const { face, codePoints } of this.runs(piece, style)) {
					this.fontsOnPage.add(face.name);
					this.used.add(face.name);
					parts.push(`/${face.name} ${f(style.size)} Tf`);
					if (!(face instanceof ShapedFace)) parts.push(`<${codePoints.map((c) => face.code(c)).join("")}> Tj`);
					// Extra space between letters would tear joined ones apart.
					else parts.push(...(spaced ? ["0 Tc", ...shapedOps(face, codePoints, style.size), spaced] : shapedOps(face, codePoints, style.size)));
				}
			}
			this.ops.push(`BT ${stretch !== 1 ? `${f(stretch * 100)} Tz ` : ""}${spaced && `${spaced} `}${f(x)} ${f(y)} Td ${parts.join(" ")} ET`);
		}
		if (style.underline) this.ops.push(`${f(x)} ${f(y - style.size * 0.14)} ${f(width)} ${f(style.size * 0.06)} re f`);
		if (style.strike) this.ops.push(`${f(x)} ${f(y + style.size * 0.26)} ${f(width)} ${f(style.size * 0.05)} re f`);
		this.ops.push("Q");
		return width;
	}

	private paint(value: string, x: number, y: number, style: InkStyle): void {
		this.count(value);
		const key = [value, style.size, style.bold, style.italic, style.colour].join("\u0000");
		let entry = this.pictures.get(key);
		if (entry === undefined) {
			const picture = this.painter?.paint(value, this.cellFont(style), style.colour, 1) ?? null;
			entry = picture && { drawn: this.embedPixels(picture.rgba, picture.pixelWidth, picture.pixelHeight, picture.width, picture.height), ascent: picture.ascent, offset: picture.offset };
			this.pictures.set(key, entry);
		}
		if (!entry) return;
		const { drawn, ascent, offset } = entry;
		const stretch = style.stretch ?? 1;
		this.image(drawn.ref, x - offset * stretch, y + ascent - drawn.height, drawn.width * stretch, drawn.height);
	}

	image(ref: PDFRef, x: number, y: number, width: number, height: number): void {
		this.ops.push(`q ${f(width)} 0 0 ${f(height)} ${f(x)} ${f(y)} cm /${this.use("XObject", ref)} Do Q`);
	}

	/** Colours in one image, transparency in another. */
	embedPixels(rgba: Uint8Array | Uint8ClampedArray, pixelWidth: number, pixelHeight: number, width: number, height: number): Drawn {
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
		return { ref: context.register(context.flateStream(colours, { ...common, ColorSpace: "DeviceRGB", SMask: mask })), width, height };
	}

	endPage(width: number, height: number): import("pdf-lib").PDFPage {
		const { PDFName: Name, PDFDict } = this.lib;
		const { context } = this.pdf;
		const name = (value: string): PDFName => Name.of(value);
		const page = this.pdf.addPage([width, height]);
		const fonts = PDFDict.withContext(context);
		for (const set of [this.times, this.fonts]) for (const [key, ref] of set.resources(this.fontsOnPage, name)) fonts.set(key, ref);
		for (const [key, ref] of this.rupees) if (this.fontsOnPage.has(key)) fonts.set(name(key), ref);
		const resources = PDFDict.withContext(context);
		resources.set(name("Font"), fonts);
		for (const [kind, group] of this.resources) {
			const dict = PDFDict.withContext(context);
			for (const [key, ref] of group) dict.set(name(key), ref);
			resources.set(name(kind), dict);
		}
		page.node.set(name("Resources"), resources);
		page.node.set(name("Contents"), context.register(context.flateStream(this.ops.join("\n"))));
		return page;
	}

	/** Writes the fonts. Call once, after the last page. */
	finish(): void {
		this.fonts.write(this.pdf, this.lib, this.used);
	}

	/** Names of the scripts that had to be drawn as pictures. */
	paintedScripts(): string[] {
		return this.missing.size ? reportCharacters(this.missing, () => false).groups.map(({ name }) => name) : [];
	}
}
