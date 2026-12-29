import { describe, expect, test } from "bun:test";
import { PDFDocument, PDFRawStream, StandardFonts, decodePDFRawStream } from "pdf-lib";
import { dropHiddenPages } from "@/lib/pdf/drop-hidden-pages";

/** Three pages, where the first links to the second. */
async function linkedDocument() {
	const source = await PDFDocument.create();
	const font = await source.embedFont(StandardFonts.Helvetica);
	const pages = ["PUBLIC", "SECRET", "LAST"].map((label) => {
		const page = source.addPage([400, 400]);
		page.drawText(label, { x: 40, y: 300, size: 30, font });
		return page;
	});
	const { context } = source;
	pages[0].node.addAnnot(
		context.register(context.obj({ Type: "Annot", Subtype: "Link", Rect: [40, 280, 200, 330], Dest: [pages[1].ref, "Fit"] })),
	);
	return PDFDocument.load(await source.save());
}

/** Every content stream stored in the file, whether or not a page shows it. */
async function storedText(bytes: Uint8Array) {
	const document = await PDFDocument.load(bytes);
	return document.context
		.enumerateIndirectObjects()
		.filter(([, object]) => object instanceof PDFRawStream)
		.map(([, object]) => new TextDecoder("latin1").decode(decodePDFRawStream(object as PDFRawStream).decode()))
		.join("\n")
		.toUpperCase();
}

const hex = (text: string) => Buffer.from(text).toString("hex").toUpperCase();

async function keepFirstAndLast(clean: boolean) {
	const source = await linkedDocument();
	const output = await PDFDocument.create();
	for (const page of await output.copyPages(source, [0, 2])) output.addPage(page);
	const removed = clean ? await dropHiddenPages(output) : 0;
	return { removed, bytes: await output.save() };
}

describe("removed pages", () => {
	test("a linked page would otherwise stay inside the file", async () => {
		const { bytes } = await keepFirstAndLast(false);
		expect(await storedText(bytes)).toContain(hex("SECRET"));
	});

	test("are gone after the clean-up, and kept pages are intact", async () => {
		const { removed, bytes } = await keepFirstAndLast(true);
		const text = await storedText(bytes);
		expect(removed).toBe(1);
		expect(text).not.toContain(hex("SECRET"));
		expect(text).toContain(hex("PUBLIC"));
		expect(text).toContain(hex("LAST"));
		expect((await PDFDocument.load(bytes)).getPageCount()).toBe(2);
	});

	test("a document without hidden pages is left alone", async () => {
		expect(await dropHiddenPages(await linkedDocument())).toBe(0);
	});
});
