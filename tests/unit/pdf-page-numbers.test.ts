import { describe, expect, test } from "bun:test";
import { degrees, PDFDocument } from "pdf-lib";
import { looksLikePdf, openPdf, parsePageList } from "@/lib/pdf/open-pdf";
import { addPageNumbers, formatPageNumber } from "@/lib/pdf/page-marks";
import { displaySize, toPagePoint } from "@/lib/pdf/page-stamps";

const options = { pages: "", format: "Page {page} of {total}", start: 1, style: "1, 2, 3" as const, position: "Bottom center", size: 10, margin: 24, color: "#000000" };
const blank = async (pages: number) => {
	const pdf = await PDFDocument.create();
	for (let i = 0; i < pages; i++) pdf.addPage([595.28, 841.89]);
	return pdf;
};

describe("page lists", () => {
	test("blank, single pages, ranges and an open end", () => {
		expect(parsePageList("", 3)).toEqual([0, 1, 2]);
		expect(parsePageList("1, 3-5", 9)).toEqual([0, 2, 3, 4]);
		expect(parsePageList("2-", 4)).toEqual([1, 2, 3]);
		expect(parsePageList("5-3 3", 9)).toEqual([2, 3, 4]);
	});
	test("wrong pages say what is wrong", () => {
		expect(() => parsePageList("12", 9)).toThrow("which has 9 pages");
		expect(() => parsePageList("two", 9)).toThrow("not a page or a range");
	});
});

describe("number styles", () => {
	test("roman numerals", () => {
		expect([1, 4, 9, 14, 40, 90, 400, 1994].map((n) => formatPageNumber(n, "i, ii, iii"))).toEqual(["i", "iv", "ix", "xiv", "xl", "xc", "cd", "mcmxciv"]);
		expect(formatPageNumber(49, "I, II, III")).toBe("XLIX");
	});
	test("letters repeat after z, as PDF page labels do", () => {
		expect([1, 26, 27, 52, 53].map((n) => formatPageNumber(n, "a, b, c"))).toEqual(["a", "z", "aa", "zz", "aaa"]);
	});
});

describe("places on turned pages", () => {
	// A page 100 wide and 200 high in its own axes. Shown a quarter turn clockwise, its right edge
	// is at the bottom, so the reader's bottom-right corner is the point (100, 200) of the page.
	const box = { x: 0, y: 0, width: 100, height: 200 };
	test("display size swaps on quarter turns", () => {
		expect(displaySize(box, 90)).toEqual({ width: 200, height: 100 });
		expect(displaySize(box, 180)).toEqual({ width: 100, height: 200 });
	});
	test("displayed corners map to the right page corner", () => {
		expect(toPagePoint(box, 0, 0, 0)).toEqual({ x: 0, y: 0 });
		expect(toPagePoint(box, 90, 0, 0)).toEqual({ x: 100, y: 0 });
		expect(toPagePoint(box, 90, 200, 0)).toEqual({ x: 100, y: 200 });
		expect(toPagePoint(box, 180, 0, 0)).toEqual({ x: 100, y: 200 });
		expect(toPagePoint(box, 270, 0, 0)).toEqual({ x: 0, y: 200 });
		expect(toPagePoint(box, 270, 200, 0)).toEqual({ x: 0, y: 0 });
	});
	test("a shifted visible box moves the point with it", () => {
		expect(toPagePoint({ x: 50, y: 60, width: 100, height: 200 }, 0, 10, 20)).toEqual({ x: 60, y: 80 });
	});
});

describe("adding numbers", () => {
	test("a skipped cover is left out of the total", async () => {
		const done = await addPageNumbers(await blank(9), { ...options, pages: "2-" });
		expect(done.numbered).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
		expect([done.first, done.last]).toEqual(["Page 1 of 8", "Page 8 of 8"]);
	});
	test("a different first number runs through", async () => {
		const done = await addPageNumbers(await blank(3), { ...options, start: 10, format: "{page}" });
		expect([done.first, done.last]).toEqual(["10", "12"]);
	});
	test("wrong settings are refused with a reason", async () => {
		await expect(addPageNumbers(await blank(1), { ...options, format: "Page" })).rejects.toThrow("needs {page}");
		await expect(addPageNumbers(await blank(1), { ...options, format: "पृष्ठ {page}" })).rejects.toThrow("does not have");
		await expect(addPageNumbers(await blank(1), { ...options, start: Number.NaN })).rejects.toThrow("whole number");
	});
	test("turned pages keep their turn", async () => {
		const pdf = await blank(1);
		pdf.getPage(0).setRotation(degrees(90));
		const done = await addPageNumbers(pdf, options);
		expect((await PDFDocument.load(done.bytes)).getPage(0).getRotation().angle).toBe(90);
	});
});

describe("files that cannot be used", () => {
	test("a text file with a PDF name", async () => {
		expect(looksLikePdf(new TextEncoder().encode("hello"))).toBe(false);
		await expect(openPdf(new File(["hello"], "notes.pdf"))).rejects.toThrow("is not a PDF inside");
	});
	test("a cut-off PDF", async () => {
		const bytes = await (await blank(2)).save();
		await expect(openPdf(new File([bytes.slice(0, 200)], "cut.pdf"))).rejects.toThrow("damaged or incomplete");
	});
});
