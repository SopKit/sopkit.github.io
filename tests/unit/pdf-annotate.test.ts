import { describe, expect, test } from "bun:test";
import { PDFArray, PDFDict, PDFName } from "pdf-lib";
import { addAnnotations, coverLines } from "@/lib/pdf/annotate";
import { awkwardPages, seen } from "./pdf-seen";

const at = { x: 50, y: 70, width: 120, height: 16 };

test("marks lie where they were drawn on turned and cropped pages, with their comment", async () => {
	const pdf = await awkwardPages();
	addAnnotations(pdf, [1, 2, 3, 4, 5, 6].map((page) => ({ kind: "highlight" as const, page, color: "#ffd400", comment: `Check ${page}`, areas: [at] })), { author: "Asha", date: new Date(0) });
	const pages = await seen(await pdf.save());
	pages.forEach((page, index) => expect(page.marks).toEqual([{ kind: "Highlight", contents: `Check ${index + 1}`, left: 50, top: 70, right: 170, bottom: 86 }]));
});

test("every kind is a real annotation of its own type", async () => {
	const pdf = await awkwardPages();
	const mark = { page: 1, color: "#d92020", areas: [at] };
	addAnnotations(pdf, [
		{ ...mark, kind: "underline" },
		{ ...mark, kind: "strike" },
		{ ...mark, kind: "box" },
		{ ...mark, kind: "note", comment: "प्रश्न?" },
		{ ...mark, kind: "pen", areas: [], points: [{ x: 10, y: 10 }, { x: 30, y: 40 }], width: 2 },
	]);
	const [{ marks }] = await seen(await pdf.save());
	expect(marks.map(({ kind }) => kind)).toEqual(["Underline", "StrikeOut", "Square", "Text", "Ink"]);
	expect(marks[3].contents).toBe("प्रश्न?");
	expect(marks[4]).toMatchObject({ left: 8, top: 8, right: 32, bottom: 42 });
});

test("a note hangs from the spot that was clicked, also on turned and cropped pages", async () => {
	const pdf = await awkwardPages();
	addAnnotations(pdf, [1, 2, 3, 4, 5, 6].map((page) => ({ kind: "note" as const, page, color: "#ffe14d", comment: "Hi", areas: [{ x: 50, y: 70, width: 20, height: 20 }] })));
	const corners = pdf.getPages().map((page) => {
		const [left, , , top] = page.node.Annots()?.lookup(0, PDFDict).lookup(PDFName.of("Rect"), PDFArray).asArray().map((value) => Number(value.toString())) ?? [];
		return [left, top];
	});
	// Worked out by hand: 50 from the left and 70 from the top of the page as shown.
	expect(corners).toEqual([[50, 730], [70, 50], [550, 70], [530, 750], [150, 480], [170, 100]]);
});

describe("a drag over text", () => {
	const words = [
		{ x: 10, y: 10, width: 40, height: 10 },
		{ x: 60, y: 11, width: 40, height: 9 },
		{ x: 10, y: 30, width: 90, height: 10 },
		{ x: 10, y: 50, width: 90, height: 10 },
	];
	test("becomes one area for each line it touches", () => {
		expect(coverLines(words, { x: 30, y: 12, width: 50, height: 26 })).toEqual([
			{ x: 30, y: 10, width: 50, height: 10 },
			{ x: 30, y: 30, width: 50, height: 10 },
		]);
	});
	test("needs no height: a straight stroke marks the line it crosses", () => {
		expect(coverLines(words, { x: 5, y: 34, width: 60, height: 0 })).toEqual([{ x: 10, y: 30, width: 55, height: 10 }]);
	});
	test("that slips between two lines marks the one it touches most", () => {
		expect(coverLines(words, { x: 10, y: 37, width: 90, height: 14 })).toEqual([{ x: 10, y: 30, width: 90, height: 10 }]);
	});
	test("stays as drawn where there is no text, as on a scan", () => {
		const drag = { x: 200, y: 12, width: 50, height: 26 };
		expect(coverLines(words, drag)).toEqual([drag]);
		expect(coverLines([], { x: 20, y: 100, width: 50, height: 0 })).toEqual([{ x: 20, y: 94, width: 50, height: 12 }]);
	});
});
