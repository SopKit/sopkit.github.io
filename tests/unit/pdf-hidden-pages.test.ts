import { beforeAll, describe, expect, test } from "bun:test";
import { PDFArray, PDFDict, PDFDocument, PDFName } from "pdf-lib";
import { pdf as engine } from "@/lib/engines/pdf.js";
import { keepPages, joinPages } from "@/lib/pdf/keep-pages";
import { pdfFile, SECRET, secretDocument, storedText } from "./pdf-fixtures";

type Output = { name: string; blob: Blob };
let source: Uint8Array;
beforeAll(async () => {
	source = await secretDocument();
});

const run = async (tool: string, values: Record<string, unknown>) =>
	(await (engine as Record<string, { run: (values: unknown) => Promise<Output[]> }>)[tool].run({ files: [pdfFile(source)], ...values }))[0];
const bytesOf = async (output: Output) => new Uint8Array(await output.blob.arrayBuffer());

describe("the search finds the secret when it is there", () => {
	test("in the untouched file, in every place it was put", async () => {
		const text = await storedText(source);
		expect(text.split(SECRET).length - 1).toBeGreaterThanOrEqual(7);
	});

	test("pdf-lib's own copyPages and removePage both leave it inside", async () => {
		const original = await PDFDocument.load(source);
		const copy = await PDFDocument.create();
		for (const page of await copy.copyPages(original, [0, 2, 3])) copy.addPage(page);
		expect(await storedText(await copy.save())).toContain(SECRET);
		original.removePage(1);
		expect(await storedText(await original.save())).toContain(SECRET);
	});
});

describe("tools that leave pages out", () => {
	const cases: [string, Record<string, unknown>, number][] = [
		["pdf-extract", { pages: "1, 3-4" }, 3],
		["pdf-extract-odd-even", { parity: "Odd pages (1, 3, 5 …)" }, 2],
	];
	for (const [tool, values, count] of cases) {
		test(tool, async () => {
			const bytes = await bytesOf(await run(tool, values));
			const text = await storedText(bytes);
			expect(text).toContain("First page");
			expect(text).not.toContain(SECRET);
			expect((await PDFDocument.load(bytes)).getPageCount()).toBe(count);
		});
	}

	// The split, delete and page picker screens call keepPages with the pages they keep.
	const kept: [string, number[]][] = [
		["deleting a page", [0, 2, 3]],
		["a new page order", [3, 2, 0]],
		["the same page twice", [0, 0, 2]],
	];
	for (const [what, pages] of kept) {
		test(what, async () => {
			const bytes = await (await keepPages(await PDFDocument.load(source), pages)).save();
			const text = await storedText(bytes);
			expect(text).toContain("First page");
			expect(text).not.toContain(SECRET);
			expect((await PDFDocument.load(bytes)).getPageCount()).toBe(pages.length);
		});
	}

	test("a file split into single pages keeps the secret in its own part only", async () => {
		const pdf = await PDFDocument.load(source);
		const found: boolean[] = [];
		for (const page of [0, 1, 2, 3]) found.push((await storedText(await (await keepPages(pdf, [page])).save())).includes(SECRET));
		expect(found).toEqual([false, true, false, false]);
	});

	test("joining chosen pages of two files", async () => {
		const [a, b] = [await PDFDocument.load(source), await PDFDocument.load(source)];
		const joined = await joinPages([{ source: a, pages: [0] }, { source: b, pages: [0, 3] }]);
		const bytes = await joined.save();
		expect(await storedText(bytes)).not.toContain(SECRET);
		const names = (await PDFDocument.load(bytes)).getForm().getFields().map((field) => field.getName());
		expect(names).toEqual(["person.city", "person_2.city"]);
	});
});

describe("what belongs to the kept pages stays", () => {
	const N = PDFName.of;
	const open = async (pages: number[]) => PDFDocument.load(await (await keepPages(await PDFDocument.load(source), pages)).save());

	test("a link between two kept pages still leads to that page", async () => {
		const pdf = await open([2, 0]);
		const links = pdf.getPage(1).node.lookup(N("Annots"), PDFArray).asArray().map((ref) => pdf.context.lookup(ref, PDFDict)).filter((dict) => dict.get(N("Subtype")) === N("Link"));
		// The two links to the removed page are gone with it.
		expect(links.map((dict) => dict.lookup(N("Dest"), PDFArray).get(0))).toEqual([pdf.getPage(0).ref]);
	});

	test("a link by name works without the name list of the old file", async () => {
		const pdf = await open([0, 1]);
		const links = pdf.getPage(0).node.lookup(N("Annots"), PDFArray).asArray().map((ref) => pdf.context.lookup(ref, PDFDict)).filter((dict) => dict.has(N("Dest")));
		expect(links.map((dict) => dict.lookup(N("Dest"), PDFArray).get(0))).toEqual([pdf.getPage(1).ref, pdf.getPage(1).ref]);
	});

	test("bookmarks of kept pages, in place and in order", async () => {
		const pdf = await open([0, 2]);
		const outline = pdf.catalog.lookup(N("Outlines"), PDFDict);
		const first = outline.lookup(N("First"), PDFDict);
		const last = first.lookup(N("Next"), PDFDict);
		expect([first, last].map((item) => (item.lookup(N("Title")) as { decodeText(): string }).decodeText())).toEqual(["Start", "Third"]);
		expect(last.lookup(N("Dest"), PDFArray).get(0)).toBe(pdf.getPage(1).ref);
		expect(last.has(N("Next"))).toBe(false);
	});

	test("form fields can still be filled in", async () => {
		const pdf = await open([0]);
		const field = pdf.getForm().getTextField("person.city");
		expect(field.getText()).toBe("Patna");
		field.setText("Ranchi");
		expect(field.getText()).toBe("Ranchi");
	});
});
