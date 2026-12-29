import { describe, expect, test } from "bun:test";
import { decodePDFRawStream, degrees, PDFArray, PDFDocument, PDFName, type PDFRawStream } from "pdf-lib";
import { cropPage, drawPicture } from "@/lib/pdf/place-on-page";
import { planSplit, pagesAsTyped } from "@/lib/pdf/split-plan";

const PNG = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="), (c) => c.charCodeAt(0));

/** Where the corners of the drawn picture land, in page coordinates. */
async function pictureCorners(made: PDFDocument) {
	const pdf = await PDFDocument.load(await made.save());
	const streams = pdf.getPage(0).node.lookup(PDFName.of("Contents"), PDFArray).asArray();
	const text = streams.map((ref) => new TextDecoder().decode(decodePDFRawStream(pdf.context.lookup(ref) as PDFRawStream).decode())).join("\n");
	let m = [1, 0, 0, 1, 0, 0];
	for (const [, numbers] of text.matchAll(/([-\d.e\s]+) cm/g)) {
		const [a, b, c, d, e, f] = numbers.trim().split(/\s+/).map(Number);
		m = [a * m[0] + b * m[2], a * m[1] + b * m[3], c * m[0] + d * m[2], c * m[1] + d * m[3], e * m[0] + f * m[2] + m[4], e * m[1] + f * m[3] + m[5]];
	}
	return { bottomLeft: [m[4], m[5]], topRight: [m[0] + m[2] + m[4], m[1] + m[3] + m[5]] };
}

describe("a picture is placed where the reader sees it", () => {
	// Visible area 400 x 600, starting at 50,20 of a larger page. Box: 10 from the left, 20 from the top, 100 x 30.
	const cases: [number, number[], number[]][] = [
		[0, [60, 570], [160, 600]],
		[90, [100, 30], [70, 130]],
		[180, [440, 70], [340, 40]],
		[270, [400, 610], [430, 510]],
	];
	for (const [turn, bottomLeft, topRight] of cases) {
		test(`page turned by ${turn}`, async () => {
			const pdf = await PDFDocument.create();
			const page = pdf.addPage([700, 800]);
			page.setCropBox(50, 20, 400, 600);
			page.setRotation(degrees(turn));
			drawPicture(page, await pdf.embedPng(PNG), { x: 10, y: 20, width: 100, height: 30 });
			const found = await pictureCorners(pdf);
			expect(found.bottomLeft.map((n) => Math.round(n))).toEqual(bottomLeft);
			expect(found.topRight.map((n) => Math.round(n))).toEqual(topRight);
		});
	}
});

describe("cropping follows the displayed edges", () => {
	const cases: [number, number[]][] = [
		[0, [60, 60, 360, 540]],
		[90, [70, 30, 340, 560]],
		[180, [80, 40, 360, 540]],
		[270, [90, 50, 340, 560]],
	];
	for (const [turn, box] of cases) {
		test(`page turned by ${turn}`, async () => {
			const pdf = await PDFDocument.create();
			const page = pdf.addPage([700, 800]);
			page.setCropBox(50, 20, 400, 600);
			page.setRotation(degrees(turn));
			cropPage(page, { left: 10, top: 20, right: 30, bottom: 40 }, "Page 1");
			const { x, y, width, height } = page.getCropBox();
			expect([x, y, width, height]).toEqual(box);
		});
	}
});

describe("page plans", () => {
	const plan = (choice: Partial<Parameters<typeof planSplit>[0]>, pages: number) =>
		planSplit({ mode: "ranges", ranges: "", together: false, every: "2", ...choice }, pages).map(({ label, pages: list }) => [label, list.map((i) => i + 1).join(" ")]);

	test("ranges, blocks and single pages", () => {
		expect(plan({ ranges: "1-3, 10-, 1-3" }, 12)).toEqual([["pages-01-03", "1 2 3"], ["pages-10-12", "10 11 12"], ["pages-01-03-2", "1 2 3"]]);
		expect(plan({ ranges: "4, 1-2", together: true }, 5)).toEqual([["selected-pages", "1 2 4"]]);
		expect(plan({ mode: "every", every: "2" }, 5)).toEqual([["pages-1-2", "1 2"], ["pages-3-4", "3 4"], ["page-5", "5"]]);
		expect(plan({ mode: "single" }, 2)).toEqual([["page-1", "1"], ["page-2", "2"]]);
	});

	test("mistakes are named", () => {
		expect(() => plan({}, 5)).toThrow("Type the pages first");
		expect(() => plan({ ranges: "9" }, 5)).toThrow('"9" is outside this document, which has 5 pages.');
		expect(() => plan({ mode: "every", every: "5" }, 5)).toThrow("Choose fewer than 5");
		expect(() => plan({ mode: "single" }, 1)).toThrow("only one page");
	});

	test("the merger keeps the typed order", () => {
		expect(pagesAsTyped("5, 1-3, 2", 6)).toEqual([4, 0, 1, 2]);
		expect(pagesAsTyped(" ", 3)).toEqual([0, 1, 2]);
	});
});
