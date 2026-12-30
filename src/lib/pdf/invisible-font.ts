/**
 * A font for the invisible words over a scan. Every letter is the same plain box, which is never drawn. Its codes
 * are the letters themselves (UTF-16), so every script can be searched and
 * copied, and the font adds about 1 KB to the file. Tesseract writes its own
 * searchable PDF files the same way.
 */
import type { PDFDocument, PDFFont, PDFHexString, PDFRef } from "pdf-lib";
import { utf16Hex } from "../epub/indic";

/** Every code is half as wide as the font size. */
const UNIT_WIDTH = 0.5;
const BOX_BYTES = 36;

/**
 * A TrueType file with an empty glyph and a box, the least that PDF readers accept. The box has a size, because the PDF
 * reader in Chrome leaves out a word whose shapes have none, such as a single Chinese sign.
 */
function boxFontFile(): Uint8Array {
	const table = (size: number, fill: (view: DataView) => void) => {
		const view = new DataView(new ArrayBuffer(size));
		fill(view);
		return new Uint8Array(view.buffer);
	};
	const tables: [string, Uint8Array][] = [
		["glyf", table(BOX_BYTES, (v) => {
			v.setInt16(0, 1); // one outline
			v.setInt16(6, 500); // right and upper edge
			v.setInt16(8, 1000);
			v.setUint16(10, 3); // last of its four points
			for (let i = 14; i < 18; i++) v.setUint8(i, 1); // corners, not curves
			[0, 500, 0, -500, 0, 0, 1000, 0].forEach((step, i) => v.setInt16(18 + i * 2, step));
		})],
		["head", table(54, (v) => {
			v.setUint32(0, 0x00010000);
			v.setUint32(12, 0x5f0f3cf5);
			v.setUint16(18, 1000); // units per em
			v.setInt16(40, 500); // widest glyph
			v.setInt16(42, 1000);
			v.setUint16(46, 8); // smallest readable size
			v.setInt16(48, 2);
		})],
		["hhea", table(36, (v) => {
			v.setUint32(0, 0x00010000);
			v.setInt16(4, 1000);
			v.setUint16(10, 500);
			v.setInt16(18, 1);
			v.setUint16(34, 2);
		})],
		["hmtx", table(8, (v) => {
			v.setUint16(0, 500);
			v.setUint16(4, 500);
		})],
		["loca", table(6, (v) => v.setUint16(4, BOX_BYTES / 2))],
		["maxp", table(32, (v) => {
			v.setUint32(0, 0x00010000);
			v.setUint16(4, 2);
			v.setUint16(6, 4); // points and outlines of a glyph, at most
			v.setUint16(8, 1);
			v.setUint16(14, 1);
		})],
	];
	const start = 12 + tables.length * 16;
	const out = new Uint8Array(tables.reduce((size, [, data]) => size + ((data.length + 3) & ~3), start));
	const view = new DataView(out.buffer);
	view.setUint32(0, 0x00010000);
	view.setUint16(4, tables.length);
	view.setUint16(6, 64);
	view.setUint16(8, 2);
	view.setUint16(10, tables.length * 16 - 64);
	let at = start;
	tables.forEach(([tag, data], i) => {
		const record = 12 + i * 16;
		for (let c = 0; c < 4; c++) out[record + c] = tag.charCodeAt(c);
		const padded = new Uint8Array((data.length + 3) & ~3);
		padded.set(data);
		const words = new DataView(padded.buffer);
		let sum = 0;
		for (let w = 0; w < padded.length; w += 4) sum = (sum + words.getUint32(w)) >>> 0;
		view.setUint32(record + 4, sum);
		view.setUint32(record + 8, at);
		view.setUint32(record + 12, data.length);
		out.set(data, at);
		at += padded.length;
	});
	return out;
}

export interface InvisibleFont {
	ref: PDFRef;
	name: string;
	/** Hex digits of a PDF string. */
	encode(text: string): string;
	/** Width at a font size of 1. */
	width(text: string): number;
}

export function invisibleFont(pdf: PDFDocument, lib: typeof import("pdf-lib")): InvisibleFont {
	const { context } = pdf;
	const file = boxFontFile();
	const name = "InvisibleText";
	const glyphOne = new Uint8Array(0x20000);
	for (let i = 1; i < glyphOne.length; i += 2) glyphOne[i] = 1;
	const descriptor = context.obj({
		Type: "FontDescriptor", FontName: name, Flags: 5, FontBBox: [0, 0, 500, 1000], ItalicAngle: 0, Ascent: 1000, Descent: 0, CapHeight: 1000, StemV: 80,
		FontFile2: context.register(context.flateStream(file, { Length1: file.length })),
	});
	const descendant = context.obj({
		Type: "Font", Subtype: "CIDFontType2", BaseFont: name, DW: UNIT_WIDTH * 1000,
		CIDSystemInfo: { Registry: lib.PDFString.of("Adobe"), Ordering: lib.PDFString.of("Identity"), Supplement: 0 },
		FontDescriptor: context.register(descriptor),
		CIDToGIDMap: context.register(context.flateStream(glyphOne)),
	});
	const letters = `/CIDInit /ProcSet findresource begin
12 dict begin
begincmap
/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def
/CMapName /Adobe-Identity-UCS def
/CMapType 2 def
1 begincodespacerange
<0000> <ffff>
endcodespacerange
1 beginbfrange
<0000> <ffff> <0000>
endbfrange
endcmap
CMapName currentdict /CMap defineresource pop
end
end`;
	const ref = context.register(
		context.obj({ Type: "Font", Subtype: "Type0", BaseFont: name, Encoding: "Identity-H", DescendantFonts: [context.register(descendant)], ToUnicode: context.register(context.flateStream(letters)) }),
	);
	return { ref, name, encode: utf16Hex, width: (text) => text.length * UNIT_WIDTH };
}

export interface LayerWord {
	font: Pick<PDFFont, "name" | "ref">;
	code: PDFHexString;
	/** Width at a font size of 1. */
	width: number;
}

/** Two fonts for invisible words: Helvetica for the letters it has, and the font above for all other scripts. */
export async function layerFonts(pdf: PDFDocument, lib: typeof import("pdf-lib")): Promise<(word: string) => LayerWord> {
	const latin = await pdf.embedFont(lib.StandardFonts.Helvetica);
	const known = new Set(latin.getCharacterSet());
	let other: InvisibleFont | undefined;
	return (word) => {
		if (Array.from(word).every((character) => known.has(character.codePointAt(0)!))) return { font: latin, code: latin.encodeText(word), width: latin.widthOfTextAtSize(word, 1) };
		other ??= invisibleFont(pdf, lib);
		// Emoji take two codes, which readers would show as two wrong signs.
		const text = word.replace(/[\u{10000}-\u{10ffff}]\ufe0f?/gu, "");
		return { font: other, code: lib.PDFHexString.of(other.encode(text)), width: other.width(text) };
	};
}
