import { describe, expect, test } from "bun:test";
import { degrees, PDFDocument, PDFName, StandardFonts } from "pdf-lib";
import { pdf as engine } from "@/lib/engines/pdf.js";
import { pdfFile } from "./pdf-fixtures";
import { awkwardPages, seen } from "./pdf-seen";

/** The page tools that add, copy, number, resize and widen pages, run the way the page runs them. */

type Output = { name: string; blob: Blob; text?: string };
const run = async (tool: string, source: PDFDocument, values: Record<string, unknown>) => {
	const [output] = await (engine as unknown as Record<string, { run: (values: unknown) => Promise<Output[]> }>)[tool].run({ files: [pdfFile(await source.save())], ...values });
	return { ...output, bytes: new Uint8Array(await output.blob.arrayBuffer()) };
};
const sizes = (pages: { width: number; height: number }[]) => pages.map(({ width, height }) => `${width}x${height}`);

async function numbered(count: number) {
	const pdf = await PDFDocument.create();
	const font = await pdf.embedFont(StandardFonts.Helvetica);
	for (let i = 1; i <= count; i++) pdf.addPage([300, 400]).drawText(`P${i}`, { x: 50, y: 300, size: 20, font });
	return pdf;
}
const order = async (bytes: Uint8Array) => (await seen(bytes)).map(({ text }) => text[0]?.text ?? "-").join(" ");

describe("pdf-margins", () => {
	test("the left margin is on the reader's left on turned and cropped pages", async () => {
		const before = await seen(await (await awkwardPages()).save());
		const { bytes } = await run("pdf-margins", await awkwardPages(), { pages: "", unit: "Points", left: 50, right: 0, top: 30, bottom: 0 });
		const after = await seen(bytes);
		expect(sizes(after)).toEqual(["650x830", "850x630", "650x830", "850x630", "350x530", "550x330"]);
		after.forEach((page, i) => expect(page.text[0]).toMatchObject({ x: before[i].text[0].x + 50, y: before[i].text[0].y + 30 }));
	});

	test("binding margins change sides on even pages, and millimetres are converted", async () => {
		const { bytes } = await run("pdf-margins", await numbered(2), { pages: "", unit: "Millimetres", left: 25.4, mirror: true });
		const pages = await seen(bytes);
		expect(sizes(pages)).toEqual(["372x400", "372x400"]);
		expect(pages.map(({ text }) => text[0].x)).toEqual([122, 50]);
	});

	test("no margin at all is refused", async () => {
		await expect(run("pdf-margins", await numbered(1), { pages: "", unit: "Points" })).rejects.toThrow(/at least one side/);
	});
});

describe("pdf-duplicate", () => {
	test("copies go after each page or behind the document", async () => {
		expect(await order((await run("pdf-duplicate", await numbered(3), { pages: "1,3", copies: 2, place: "Right after each page" })).bytes)).toBe("P1 P1 P1 P2 P3 P3 P3");
		expect(await order((await run("pdf-duplicate", await numbered(3), { pages: "1-3", copies: 1, place: "At the end, set by set" })).bytes)).toBe("P1 P2 P3 P1 P2 P3");
	});
	test("asks which pages when none are given", async () => {
		await expect(run("pdf-duplicate", await numbered(3), { pages: " ", copies: 1 })).rejects.toThrow(/Type the pages/);
	});
});

describe("pdf-add-blank-page", () => {
	const cases: [string, Record<string, unknown>, string][] = [
		["At the start", {}, "- P1 P2 P3"],
		["At the end", { count: 2 }, "P1 P2 P3 - -"],
		["After a page", { position: 1 }, "P1 - P2 P3"],
		["Before a page", { position: 3 }, "P1 P2 - P3"],
		["After every page", {}, "P1 - P2 - P3 -"],
	];
	for (const [where, more, wanted] of cases) {
		test(where, async () => expect(await order((await run("pdf-add-blank-page", await numbered(3), { where, count: 1, position: 1, paper: "Same as the page next to it", ...more })).bytes)).toBe(wanted));
	}
	test("the blank page has the visible size of its neighbour, also when that is turned or cropped", async () => {
		const { bytes } = await run("pdf-add-blank-page", await awkwardPages(), { where: "After every page", count: 1, paper: "Same as the page next to it" });
		expect(sizes(await seen(bytes)).filter((_, i) => i % 2)).toEqual(["600x800", "800x600", "600x800", "800x600", "300x500", "500x300"]);
	});
	test("a page number past the end is refused", async () => {
		await expect(run("pdf-add-blank-page", await numbered(3), { where: "After a page", position: 9, count: 1 })).rejects.toThrow(/Page number/);
	});
});

test("pdf-page-labels numbers the front pages apart", async () => {
	const { text } = await run("pdf-page-labels", await numbered(4), { front: 2, style: "1, 2, 3", start: 1, prefix: "" });
	expect(text?.split("\n")).toEqual(["Page 1 of the file: i", "Page 2 of the file: ii", "Page 3 of the file: 1", "Page 4 of the file: 2"]);
	expect((await run("pdf-page-labels", await numbered(2), { front: 0, style: "A, B, C", start: 26, prefix: "App-" })).text).toBe("Page 1 of the file: App-Z\nPage 2 of the file: App-AA");
});

test("pdf-attach-files lists what it stored and refuses a second file of the same name", async () => {
	const note = new File(["hello"], "note.txt", { type: "text/plain" });
	expect((await run("pdf-attach-files", await numbered(1), { attachments: [note] })).text).toMatch(/^Attachments in the new file: 1\nnote\.txt \(5 /);
	await expect(run("pdf-attach-files", await numbered(1), { attachments: [note, note] })).rejects.toThrow(/already an attachment called "note\.txt"/);
});

test("pdf-resize keeps links on the words they belong to", async () => {
	const pdf = await numbered(1);
	const page = pdf.getPage(0);
	page.setRotation(degrees(90));
	page.setCropBox(20, 40, 200, 300);
	const [before] = await seen(await pdf.save());
	const word = before.text[0];
	page.node.addAnnot(pdf.context.register(pdf.context.obj({ Type: "Annot", Subtype: "Link", Rect: [45, 295, 85, 320], A: { S: "URI", URI: "x" } })));
	const [link] = (await seen(await pdf.save()))[0].marks;
	const { bytes } = await run("pdf-resize", pdf, { pages: "", paper: "A4", orientation: "Auto", margin: 0 });
	const [after] = await seen(bytes);
	const scale = Math.min(after.width / before.width, after.height / before.height);
	expect(after.marks.map(({ kind }) => kind)).toEqual(["Link"]);
	expect(Math.abs(after.text[0].x - after.marks[0].left - (word.x - link.left) * scale)).toBeLessThan(2);
	expect(Math.abs(after.text[0].y - after.marks[0].top - (word.y - link.top) * scale)).toBeLessThan(2);
	expect((await PDFDocument.load(bytes)).getPage(0).node.has(PDFName.of("Rotate"))).toBe(false);
});
