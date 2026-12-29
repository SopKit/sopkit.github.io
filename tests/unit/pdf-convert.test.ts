import { describe, expect, test } from "bun:test";
import { PDFDocument } from "pdf-lib";
import { undoPrediction } from "../../src/lib/pdf/compress";
import { pageCuts } from "../../src/lib/pdf/html-pages";
import { jpegOrientation, picturesToPdf } from "../../src/lib/pdf/image-pages";
import { type TextPiece, toBlocks } from "../../src/lib/pdf/text-blocks";
import { pageOf, pictureWidths } from "../../src/lib/pdf/word-html";

const piece = (text: string, x: number, y: number, more: Partial<TextPiece> = {}): TextPiece => ({ text, x, y, width: text.length * 5, size: 10, bold: false, italic: false, ...more });
const plain = (blocks: ReturnType<typeof toBlocks>) => blocks.map((block) => (block.type === "paragraph" ? block.runs.map(({ text }) => text).join("") : block.rows.map((row) => row.map((cell) => cell.map(({ text }) => text).join("")))));

describe("PDF to Word: text blocks", () => {
	test("joins wrapped lines, closes hyphens and starts a new paragraph after a short line", () => {
		const wide = "The library opens at nine in the morning and closes at eight on every week-";
		const blocks = toBlocks([piece(wide, 50, 100, { width: 480 }), piece("day of the year.", 50, 113), piece("Members may borrow four books.", 50, 126)], 595);
		expect(plain(blocks)).toEqual(["The library opens at nine in the morning and closes at eight on every weekday of the year.", "Members may borrow four books."]);
	});

	test("finds headings by size and centred lines by position", () => {
		const blocks = toBlocks([piece("Annual report", 230, 60, { size: 20, width: 135 }), piece("Body text that is long enough to set the usual size of this page.", 50, 100, { width: 480 })], 595);
		expect(blocks[0]).toMatchObject({ type: "paragraph", heading: 1, align: "center" });
		expect(blocks[1]).toMatchObject({ type: "paragraph", heading: 0, align: "left" });
	});

	test("rebuilds a table stored row by row or column by column", () => {
		const cells = [["Month", "Loans"], ["January", "412"], ["February", "388"]];
		const at = (row: number, column: number) => piece(cells[row][column], 50 + column * 60, 100 + row * 15);
		const byRow = [at(0, 0), at(0, 1), at(1, 0), at(1, 1), at(2, 0), at(2, 1)];
		const byColumn = [at(0, 0), at(1, 0), at(2, 0), at(0, 1), at(1, 1), at(2, 1)];
		expect(plain(toBlocks(byRow, 595))).toEqual([cells]);
		expect(plain(toBlocks(byColumn, 595))).toEqual([cells]);
	});

	test("keeps list items apart", () => {
		const blocks = toBlocks([piece("1. Fill in the form", 50, 100, { width: 480 }), piece("2. Sign it", 50, 113)], 595);
		expect(plain(blocks)).toEqual(["1. Fill in the form", "2. Sign it"]);
	});
});

describe("HTML to PDF: page cuts", () => {
	const rows = Array.from({ length: 10 }, (_, i) => ({ top: i * 30, bottom: i * 30 + 30 }));
	test("cuts between rows, never through one", () => expect(pageCuts(rows, 300, 100)).toEqual([0, 90, 180, 270, 300]));
	test("cuts through something taller than a page instead of looping", () => expect(pageCuts([{ top: 0, bottom: 250 }], 250, 100)).toEqual([0, 100, 200, 250]));
	test("obeys page breaks in the style sheet", () => expect(pageCuts(rows, 300, 200, [60])).toEqual([0, 60, 240, 300]));
	test("one page for short content", () => expect(pageCuts(rows.slice(0, 2), 60, 100)).toEqual([0, 60]));
});

describe("Image to PDF", () => {
	const exif = (orientation: number, little: boolean) => {
		const order = little ? [0x49, 0x49, 0x2a, 0, 8, 0, 0, 0] : [0x4d, 0x4d, 0, 0x2a, 0, 0, 0, 8];
		const entry = little ? [1, 0, 0x12, 1, 3, 0, 1, 0, 0, 0, orientation, 0, 0, 0] : [0, 1, 1, 0x12, 0, 3, 0, 0, 0, 1, 0, orientation, 0, 0];
		const body = [0x45, 0x78, 0x69, 0x66, 0, 0, ...order, ...entry, 0, 0, 0, 0];
		return new Uint8Array([0xff, 0xd8, 0xff, 0xe1, 0, body.length + 2, ...body, 0xff, 0xda, 0, 2]);
	};
	test("reads the camera turn in both byte orders", () => {
		expect(jpegOrientation(exif(6, true))).toBe(6);
		expect(jpegOrientation(exif(8, false))).toBe(8);
		expect(jpegOrientation(new Uint8Array([0xff, 0xd8, 0xff, 0xda]))).toBe(1);
		expect(jpegOrientation(new Uint8Array([1, 2, 3]))).toBe(1);
	});
	test("a sideways picture gets an upright page", async () => {
		const png = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAIAAAB7QOjdAAAAD0lEQVR4nGP4z8DAAMEAABD+Af+z/3BFAAAAAElFTkSuQmCC"), (c) => c.charCodeAt(0));
		const make = (turn: 0 | 90) => picturesToPdf([{ bytes: png, kind: "png", turn, extraTurn: 0 }], { pageSize: "a4", orientation: "auto", marginMm: 0 }, "Test").catch((error) => error as Error);
		const [flat, turned] = [await make(0), await make(90)];
		if (flat instanceof Error || turned instanceof Error) throw flat;
		const size = async (bytes: Uint8Array) => (await PDFDocument.load(bytes)).getPage(0).getSize();
		expect((await size(flat)).width).toBeGreaterThan((await size(flat)).height);
		expect((await size(turned)).width).toBeLessThan((await size(turned)).height);
	});
});

describe("Word to PDF", () => {
	const section = '<w:sectPr><w:pgSz w:w="15840" w:h="12240" w:orient="landscape"/><w:pgMar w:top="1440" w:right="720" w:bottom="1440" w:left="1440"/></w:sectPr>';
	test("reads paper size and margins", () => {
		expect(pageOf(section)).toEqual({ width: 792, height: 612, margin: 54 });
		expect(pageOf("")).toEqual({ width: 595.28, height: 841.89, margin: 56.7 });
	});
	test("reads the size of pictures and skips copies for newer programs", () => {
		const drawing = (cx: number) => `<w:drawing><wp:inline><wp:extent cx="${cx}" cy="1"/><a:blip r:embed="rId1"/></wp:inline></w:drawing>`;
		expect(pictureWidths(`${drawing(1905000)}<mc:AlternateContent><mc:Choice>${drawing(9525)}</mc:Choice><mc:Fallback/></mc:AlternateContent>${drawing(952500)}`)).toEqual([200, 100]);
	});
});

describe("Compressor", () => {
	test("undoes the PNG row filters", () => {
		// Rows: none, sub, up; two gray pixels each.
		expect([...undoPrediction(new Uint8Array([0, 10, 20, 1, 5, 6, 2, 1, 1]), 2, 1)]).toEqual([10, 20, 5, 11, 6, 12]);
	});
});
