import { describe, expect, test } from "bun:test";
import { PDFDocument } from "pdf-lib";
import { oddOrEven, runOddEven } from "@/lib/pdf/page-jobs";

const file = async (pages: number) => {
	const pdf = await PDFDocument.create();
	// The width carries the page number, so the order can be read back.
	for (let i = 1; i <= pages; i++) pdf.addPage([100 + i, 200]);
	return new File([(await pdf.save()) as BlobPart], "scan.pdf");
};
const order = async (blob?: Blob) => (await PDFDocument.load(await (blob as Blob).arrayBuffer())).getPages().map((page) => page.getWidth() - 100);

describe("odd and even pages", () => {
	test("positions", () => {
		expect(oddOrEven(9, false).map((i) => i + 1)).toEqual([1, 3, 5, 7, 9]);
		expect(oddOrEven(9, true).map((i) => i + 1)).toEqual([2, 4, 6, 8]);
		expect(oddOrEven(9, true, true).map((i) => i + 1)).toEqual([8, 6, 4, 2]);
	});
	test("two files, with the backs in reverse", async () => {
		const [odd, even] = await runOddEven({ files: [await file(6)], parity: "Both, as two files", reverseEven: true });
		expect([odd.name, even.name]).toEqual(["scan-odd-pages.pdf", "scan-even-pages-reversed.pdf"]);
		expect(await order(odd.blob)).toEqual([1, 3, 5]);
		expect(await order(even.blob)).toEqual([6, 4, 2]);
	});
	test("one page has no even pages", async () => {
		await expect(runOddEven({ files: [await file(1)], parity: "Even pages (2, 4, 6 …)", reverseEven: false })).rejects.toThrow("no even pages");
	});
});
