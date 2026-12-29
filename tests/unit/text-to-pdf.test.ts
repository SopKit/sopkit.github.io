import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PDFDocument } from "pdf-lib";
import { decodeText, expandTabs, startsRightToLeft, textToPdf, wrapLine } from "../../src/lib/pdf/text-to-pdf";
import type { TextPainter } from "../../src/lib/spreadsheet/sheet-pdf";

const font = (name: string) => new Uint8Array(readFileSync(fileURLToPath(new URL(`../../node_modules/pdfjs-dist/standard_fonts/LiberationSans-${name}.ttf`, import.meta.url))));
const files = { regular: font("Regular"), bold: font("Bold"), italic: font("Italic"), boldItalic: font("BoldItalic") };
const painter: TextPainter = {
	width: (text, { size }) => text.length * size,
	paint: (text, { size }) => ({ width: text.length * size, height: size, ascent: size, offset: 0, pixelWidth: 1, pixelHeight: 1, rgba: new Uint8ClampedArray([0, 0, 0, 255]) }),
};
const options = { page: [595.28, 841.89] as [number, number], margin: (20 * 72) / 25.4, size: 11, font: "Sans", title: "" };
/** Ten units for each character. */
const measure = (text: string) => text.length * 10;

describe("text-to-pdf", () => {
	test("fills pages with as many lines as fit", async () => {
		// (841.89 - 2 x 56.69) / (11 x 1.4) = 47.3 lines, so 100 lines need pages of 47, 47 and 6.
		const lines = (count: number) => Array.from({ length: count }, (_, i) => `row ${i + 1}`).join("\n");
		expect((await textToPdf(lines(100), options, files, null)).pages).toBe(3);
		expect((await textToPdf(lines(94), options, files, null)).pages).toBe(2);
		expect((await textToPdf(`${lines(47)}\n\n`, options, files, null)).pages).toBe(1);
	});

	test("starts a new page at a form feed", async () => {
		const { bytes, pages } = await textToPdf("one\ftwo\r\nthree", options, files, null);
		expect(pages).toBe(2);
		expect((await PDFDocument.load(bytes)).getPageCount()).toBe(2);
	});

	test("names the scripts that are drawn as pictures and no others", async () => {
		expect((await textToPdf("Total ₹500, €20, Привет, Ελλάδα, żółć", options, files, painter)).scripts).toEqual([]);
		expect((await textToPdf("नमस्ते world", options, files, painter)).scripts).toEqual(["Devanagari (Hindi, Marathi, Nepali, Sanskrit)"]);
	});

	test("refuses empty text and margins without room", async () => {
		expect(textToPdf(" \n ", options, files, null)).rejects.toThrow("empty");
		expect(textToPdf("a", { ...options, margin: 290 }, files, null)).rejects.toThrow("no room");
	});

	test("moves tabs to the next stop of four characters", () => {
		expect(expandTabs("\ta\tbc\tdefg\te")).toBe("    a   bc  defg    e");
	});

	test("wraps at spaces and keeps the indentation", () => {
		expect(wrapLine("aaa bbb ccc", 75, measure)).toEqual(["aaa bbb", "ccc"]);
		expect(wrapLine("  aaa bbb", 60, measure)).toEqual(["  aaa", "  bbb"]);
		expect(wrapLine("abcdefghij", 40, measure)).toEqual(["abcd", "efgh", "ij"]);
		// Chinese has no spaces, so a line may end after each character.
		expect(wrapLine("你好世界", 20, measure)).toEqual(["你好", "世界"]);
	});

	test("reads the encodings of old and new text files", () => {
		expect(decodeText(new Uint8Array([0xef, 0xbb, 0xbf, 0x41]))).toBe("A");
		expect(decodeText(new Uint8Array([0xff, 0xfe, 0x41, 0, 0xac, 0x20]))).toBe("A€");
		expect(decodeText(new Uint8Array([0xfe, 0xff, 0, 0x41]))).toBe("A");
		// Windows-1252: 0xE9 is é and 0x80 is the euro sign; both are invalid as UTF-8.
		expect(decodeText(new Uint8Array([0xe9, 0x20, 0x80]))).toBe("é €");
		expect(() => decodeText(new Uint8Array([0x50, 0x4b, 3, 4, 0, 0]))).toThrow("not plain text");
	});

	test("sees the direction of a line from its first letter", () => {
		expect(startsRightToLeft("1. مرحبا world")).toBe(true);
		expect(startsRightToLeft("world مرحبا")).toBe(false);
	});
});
