import { describe, expect, test } from "bun:test";
import { PDFDocument } from "pdf-lib";
import { bookletOrder, makeBooklet } from "@/lib/pdf/booklet";

const printed = (pages: number, rtl = false) => bookletOrder(pages, rtl).map(([l, r]) => [l === null ? 0 : l + 1, r === null ? 0 : r + 1]);

describe("booklet order", () => {
	test("8 pages: 8|1, 2|7, 6|3, 4|5, the standard saddle-stitch order", () => {
		expect(printed(8)).toEqual([[8, 1], [2, 7], [6, 3], [4, 5]]);
	});
	test("9 pages need 12 places, so 10 to 12 are blank", () => {
		expect(printed(9)).toEqual([[0, 1], [2, 0], [0, 3], [4, 9], [8, 5], [6, 7]]);
	});
	test("one page still makes one sheet", () => {
		expect(printed(1)).toEqual([[0, 1], [0, 0]]);
	});
	test("right-to-left books mirror every side", () => {
		expect(printed(4, true)).toEqual([[1, 4], [3, 2]]);
	});
	test("facing page numbers add up to the page count plus one", () => {
		for (const [left, right] of printed(64)) expect(left + right).toBe(65);
	});
});

test("sheets are landscape and there are two sides per sheet", async () => {
	const source = await PDFDocument.create();
	for (let i = 0; i < 9; i++) source.addPage([595.28, 841.89]).drawText(String(i + 1));
	const booklet = await makeBooklet(source, { sheet: [595.28, 841.89], margin: 12, gap: 8 });
	expect(booklet.getPageCount()).toBe(6);
	expect(booklet.getPage(0).getSize()).toEqual({ width: 841.89, height: 595.28 });
});
