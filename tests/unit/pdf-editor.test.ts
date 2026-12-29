import { describe, expect, test } from "bun:test";
import { PDFDocument } from "pdf-lib";
import { applyMarks, BASELINE, LINE_HEIGHT, type TextMark } from "@/lib/pdf/edit-marks";
import { storedText } from "./pdf-fixtures";
import { awkwardPages, seen } from "./pdf-seen";

const words = (page: number, more: Partial<TextMark> = {}): TextMark => ({ kind: "text", page, x: 40, y: 60, width: 100, height: 20, text: "Added", size: 20, font: "Sans", bold: false, color: "#111111", ...more });

describe("text lands where it was put on the screen", () => {
	test("on turned and cropped pages, upright", async () => {
		const pdf = await awkwardPages();
		await applyMarks(pdf, [1, 2, 3, 4, 5, 6].map((page) => words(page)));
		const pages = await seen(await pdf.save());
		expect(pages.map(({ width, height }) => [width, height])).toEqual([[600, 800], [800, 600], [600, 800], [800, 600], [300, 500], [500, 300]]);
		for (const page of pages) expect(page.text.find(({ text }) => text === "Added")).toEqual({ text: "Added", x: 40, y: Math.round(60 + 20 * BASELINE), turn: 0 });
	});

	test("each new line is one line lower", async () => {
		const pdf = await awkwardPages();
		await applyMarks(pdf, [words(2, { text: "One\n\nThree" })]);
		const [, page] = await seen(await pdf.save());
		const [one, three] = ["One", "Three"].map((word) => page.text.find(({ text }) => text === word));
		expect((three?.y ?? 0) - (one?.y ?? 0)).toBe(2 * LINE_HEIGHT * 20);
	});
});

describe("letters the built-in fonts do not have", () => {
	test("are handed over to be drawn as a picture, others stay text", async () => {
		const png = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="), (c) => c.charCodeAt(0));
		const pdf = await awkwardPages();
		const asked: string[] = [];
		const done = await applyMarks(pdf, [words(1, { text: "नमस्ते" }), words(1, { text: "Café" })], async ({ text }) => {
			asked.push(text);
			return { png, width: 50, height: 20 };
		});
		expect(asked).toEqual(["नमस्ते"]);
		expect(done).toEqual({ pages: 1, pictures: 1 });
		expect((await seen(await pdf.save()))[0].text.map(({ text }) => text)).toContain("Café");
	});
});

test("a cover only hides: the words below it stay in the file", async () => {
	const pdf = await awkwardPages();
	await applyMarks(pdf, [{ kind: "cover", page: 1, x: 190, y: 480, width: 60, height: 30, color: "#ffffff" }]);
	const bytes = await pdf.save();
	expect((await seen(bytes))[0].text.map(({ text }) => text)).toContain("Body");
	expect((await PDFDocument.load(bytes)).getPageCount()).toBe(6);
	expect(await storedText(bytes)).toContain("Body");
});
