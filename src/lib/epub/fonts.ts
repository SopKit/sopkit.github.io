/**
 * Fonts for the EPUB to PDF writer. Text in Windows-1252 (Western European)
 * can use the standard PDF fonts; everything else uses an embedded subset of
 * Liberation Sans, which covers Latin, Greek and Cyrillic.
 */
import type { PDFDocument, PDFFont, PDFName, PDFRef } from "pdf-lib";
import { baseLetter, isAccentMark, isRightToLeft, winAnsiByte } from "./characters";
import { TrueTypeFont } from "./truetype";

export type FontFamily = "serif" | "sans";

export interface FontFiles {
	regular: Uint8Array;
	bold: Uint8Array;
	italic: Uint8Array;
	boldItalic: Uint8Array;
}

/** One font as the page writer sees it. Widths are in thousandths of the font size. */
export interface Face {
	readonly name: string;
	readonly ref: PDFRef;
	has(codePoint: number): boolean;
	width(codePoint: number): number;
	/** Hex code for a PDF string; also marks the character as used. */
	code(codePoint: number): string;
}

const hex2 = (n: number) => n.toString(16).padStart(2, "0");
const hex4 = (n: number) => n.toString(16).padStart(4, "0");

class StandardFace implements Face {
	private readonly widths = new Map<number, number>();
	readonly ref: PDFRef;

	constructor(
		readonly name: string,
		private readonly font: PDFFont,
	) {
		this.ref = font.ref;
	}

	has(codePoint: number): boolean {
		return winAnsiByte(codePoint) !== 0;
	}

	width(codePoint: number): number {
		let width = this.widths.get(codePoint);
		if (width === undefined) {
			// One character at a time: pdf-lib would otherwise add kerning that the page does not apply.
			width = this.font.widthOfTextAtSize(codePoint === 0xa0 ? " " : String.fromCodePoint(codePoint), 1000);
			this.widths.set(codePoint, width);
		}
		return width;
	}

	code(codePoint: number): string {
		// A no-break space only matters while lines are broken; copied text should hold plain spaces.
		return hex2(codePoint === 0xa0 ? 0x20 : winAnsiByte(codePoint));
	}
}

class EmbeddedFace implements Face {
	private readonly used = new Map<number, number>();
	private readonly widths = new Map<number, number>();

	constructor(
		readonly name: string,
		readonly ref: PDFRef,
		readonly font: TrueTypeFont,
		private readonly postScriptName: string,
	) {}

	has(codePoint: number): boolean {
		return this.font.glyphFor(codePoint) !== 0 && !isRightToLeft(codePoint);
	}

	width(codePoint: number): number {
		let width = this.widths.get(codePoint);
		if (width === undefined) {
			width = this.font.advance(this.font.glyphFor(codePoint));
			this.widths.set(codePoint, width);
		}
		return width;
	}

	code(codePoint: number): string {
		const char = codePoint === 0xa0 ? 0x20 : codePoint;
		const glyph = this.font.glyphFor(char);
		if (!this.used.has(glyph)) this.used.set(glyph, char);
		return hex4(glyph);
	}

	/** Writes the font dictionaries once all text is placed. */
	write(pdf: PDFDocument, lib: typeof import("pdf-lib")): void {
		const { context } = pdf;
		const glyphs = [...this.used.keys()].sort((a, b) => a - b);
		const file = this.font.subset(glyphs);
		const fileRef = context.register(context.flateStream(file, { Length1: file.length }));
		const scale = 1000 / this.font.unitsPerEm;
		const tag = subsetTag(glyphs);
		const baseFont = `${tag}+${this.postScriptName}`;
		const descriptor = context.register(
			context.obj({
				Type: "FontDescriptor",
				FontName: baseFont,
				Flags: 4 + (this.font.italicAngle ? 64 : 0),
				FontBBox: this.font.bbox.map((n) => Math.round(n * scale)),
				ItalicAngle: this.font.italicAngle,
				Ascent: Math.round(this.font.ascent * scale),
				Descent: Math.round(this.font.descent * scale),
				CapHeight: Math.round(this.font.capHeight * scale),
				StemV: /Bold/.test(this.postScriptName) ? 140 : 80,
				FontFile2: fileRef,
			}),
		);
		const widths: (number | number[])[] = [];
		for (const glyph of glyphs) widths.push(glyph, [Math.round(this.font.advance(glyph) * 1000) / 1000]);
		const descendant = context.register(
			context.obj({
				Type: "Font",
				Subtype: "CIDFontType2",
				BaseFont: baseFont,
				CIDSystemInfo: { Registry: lib.PDFString.of("Adobe"), Ordering: lib.PDFString.of("Identity"), Supplement: 0 },
				FontDescriptor: descriptor,
				CIDToGIDMap: "Identity",
				DW: 500,
				W: widths,
			}),
		);
		const toUnicode = context.register(context.flateStream(toUnicodeMap(glyphs.map((g) => [g, this.used.get(g)]))));
		context.assign(
			this.ref,
			context.obj({ Type: "Font", Subtype: "Type0", BaseFont: baseFont, Encoding: "Identity-H", DescendantFonts: [descendant], ToUnicode: toUnicode }),
		);
	}
}

/** Six letters that identify the set of glyphs, as PDF requires for font subsets. */
function subsetTag(glyphs: number[]): string {
	let hash = 2166136261;
	for (const g of glyphs) hash = Math.imul(hash ^ g, 16777619) >>> 0;
	let tag = "";
	for (let i = 0; i < 6; i++) {
		tag += String.fromCharCode(65 + (hash % 26));
		hash = Math.floor(hash / 26);
	}
	return tag;
}

function toUnicodeMap(pairs: [number, number][]): string {
	const utf16 = (codePoint: number) => [...String.fromCodePoint(codePoint)].flatMap((c) => Array.from({ length: c.length }, (_, i) => hex4(c.charCodeAt(i)))).join("");
	let out =
		"/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n" +
		"/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <ffff>\nendcodespacerange\n";
	for (let i = 0; i < pairs.length; i += 100) {
		const part = pairs.slice(i, i + 100);
		out += `${part.length} beginbfchar\n${part.map(([g, c]) => `<${hex4(g)}> <${utf16(c)}>`).join("\n")}\nendbfchar\n`;
	}
	return `${out}endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`;
}

/** A stretch of text in one face; characters no font has are already replaced. */
export interface FaceRun {
	face: Face;
	codePoints: number[];
}

const BOX = 0x25a1;

export class FontSet {
	private readonly standard = new Map<string, StandardFace>();
	private readonly embedded = new Map<string, EmbeddedFace>();

	private constructor(private readonly preferEmbedded: boolean) {}

	static async create(pdf: PDFDocument, lib: typeof import("pdf-lib"), family: FontFamily, files: FontFiles | null): Promise<FontSet> {
		const set = new FontSet(family === "sans" && files !== null);
		const S = lib.StandardFonts;
		const serif = family === "serif" || !files;
		const standard: [string, string][] = [
			["m", S.Courier], ["mb", S.CourierBold], ["mi", S.CourierOblique], ["mbi", S.CourierBoldOblique],
		];
		if (serif) standard.push(["", S.TimesRoman], ["b", S.TimesRomanBold], ["i", S.TimesRomanItalic], ["bi", S.TimesRomanBoldItalic]);
		for (const [key, name] of standard) set.standard.set(key, new StandardFace(`T${key}`, await pdf.embedFont(name)));
		if (files) {
			const faces: [string, Uint8Array, string][] = [
				["", files.regular, "LiberationSans"],
				["b", files.bold, "LiberationSans-Bold"],
				["i", files.italic, "LiberationSans-Italic"],
				["bi", files.boldItalic, "LiberationSans-BoldItalic"],
			];
			for (const [key, bytes, name] of faces) {
				set.embedded.set(key, new EmbeddedFace(`U${key}`, pdf.context.nextRef(), new TrueTypeFont(bytes), name));
			}
		}
		return set;
	}

	/**
	 * Picks faces for one word. A word that the first choice cannot spell moves
	 * to the embedded font as a whole, so accents do not change style mid-word;
	 * a missing symbol switches font on its own.
	 */
	runs(word: string, bold: boolean, italic: boolean, mono: boolean): FaceRun[] {
		const style = (bold ? "b" : "") + (italic ? "i" : "");
		const embedded = this.embedded.get(style);
		const plain = this.embedded.get("");
		const first: Face = mono ? this.standard.get(`m${style}`) : this.preferEmbedded ? embedded : this.standard.get(style);
		const points: number[] = [];
		for (const char of word) points.push(char.codePointAt(0));
		const lacking = points.filter((c) => !first.has(c));
		if (lacking.length === 0) return [{ face: first, codePoints: points }];
		const spelling = lacking.some((c) => /\p{L}/u.test(String.fromCodePoint(c)));
		if (spelling && embedded && points.every((c) => embedded.has(c))) return [{ face: embedded, codePoints: points }];

		const out: FaceRun[] = [];
		const add = (face: Face, c: number) => {
			const last = out[out.length - 1];
			if (last?.face === face) last.codePoints.push(c);
			else out.push({ face, codePoints: [c] });
		};
		const options: Face[] = [first, embedded, plain].filter(Boolean);
		for (const c of points) {
			let face = options.find((f) => f.has(c));
			if (face) {
				add(face, c);
				continue;
			}
			if (isAccentMark(c)) continue;
			const base = baseLetter(c);
			face = base ? options.find((f) => f.has(base)) : undefined;
			if (face) add(face, base);
			else if (plain) add(plain, BOX);
			else add(first, 0x3f);
		}
		return out;
	}

	/** Font resources for a page dictionary. */
	resources(names: Set<string>, nameOf: (name: string) => PDFName): Map<PDFName, PDFRef> {
		const out = new Map<PDFName, PDFRef>();
		for (const face of [...this.standard.values(), ...this.embedded.values()]) {
			if (names.has(face.name)) out.set(nameOf(face.name), face.ref);
		}
		return out;
	}

	/** Finishes the embedded fonts that were used; unused ones leave no trace. */
	write(pdf: PDFDocument, lib: typeof import("pdf-lib"), names: Set<string>): void {
		for (const face of this.embedded.values()) if (names.has(face.name)) face.write(pdf, lib);
	}
}
