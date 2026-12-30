import { describe, expect, test } from "bun:test";
import { degrees, PDFDocument, StandardFonts } from "pdf-lib";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import * as worker from "pdfjs-dist/legacy/build/pdf.worker.mjs";
import type { PdfDocument, PdfJs } from "@/lib/pdf/page-text";
import { pdfToMarkdown } from "@/lib/pdf/pdf-to-markup";
import { turnToRead } from "@/lib/pdf/reading-direction";
import { readTables } from "@/lib/pdf/table-export";

// The site loads the worker from its own address, which does not exist in a test.
(globalThis as { pdfjsWorker?: unknown }).pdfjsWorker = worker;

const lib = pdfjs as unknown as PdfJs;
const open = async (pdf: PDFDocument) => (await pdfjs.getDocument({ data: await pdf.save(), useSystemFonts: true, verbosity: 0 }).promise) as unknown as PdfDocument;
const ROWS = [["Item", "Stock", "Price"], ["Pen", "14", "10.50"], ["Lamp", "3", "1,250.00"], ["Marker", "12", "4.00"]];

/** A table printed sideways on an upright page, with an upright page number. */
async function sideways(turn: 90 | 270) {
	const pdf = await PDFDocument.create();
	const font = await pdf.embedFont(StandardFonts.Helvetica);
	const page = pdf.addPage([595, 842]);
	for (const [r, row] of ROWS.entries()) for (const [c, text] of row.entries()) {
		const [along, down] = [100 + c * 150, 100 + r * 20];
		if (turn === 90) page.drawText(text, { x: down, y: along, size: 11, font, rotate: degrees(90) });
		else page.drawText(text, { x: 595 - down, y: 842 - along, size: 11, font, rotate: degrees(-90) });
	}
	page.drawText("7", { x: 300, y: 20, size: 9, font });
	return pdf;
}

describe("the direction of the text", () => {
	const view = [1, 0, 0, -1, 0, 842];
	const item = (str: string, transform: number[]) => ({ str, transform });
	test("upright, upside down and sideways text", () => {
		expect(turnToRead([item("upright", [10, 0, 0, 10, 0, 0])], view)).toBe(0);
		expect(turnToRead([item("upside down", [-10, 0, 0, -10, 0, 0])], view)).toBe(180);
		// Runs up the page: turn the page clockwise to read it.
		expect(turnToRead([item("up", [0, 10, -10, 0, 0, 0])], view)).toBe(90);
		expect(turnToRead([item("down", [0, -10, 10, 0, 0, 0])], view)).toBe(270);
	});
	test("a margin note does not turn the page", () => {
		expect(turnToRead([item("A long line of normal text", [10, 0, 0, 10, 0, 0]), item("note", [0, 10, -10, 0, 0, 0])], view)).toBe(0);
		expect(turnToRead([], view)).toBe(0);
	});
	for (const turn of [90, 270] as const) {
		test(`a table printed sideways (${turn}) is read as a table`, async () => {
			const document = await open(await sideways(turn));
			const { sheets } = await readTables(document, lib, [0], { keep: "Tables only", join: true, boundaries: [] });
			expect(sheets[0].rows).toEqual(ROWS);
			const items = await pdfToMarkdown(document, lib, [0], "t", "Nothing");
			expect(items.at(-1)?.text).toContain("| Lamp | 3 | 1,250.00 |");
		});
	}
	test("a page rotation that does not match its text", async () => {
		const pdf = await PDFDocument.create();
		pdf.addPage([400, 400]).drawText("Hello world", { x: 50, y: 200, size: 20 });
		pdf.getPage(0).setRotation(degrees(90));
		const items = await pdfToMarkdown(await open(pdf), lib, [0], "t", "Nothing");
		expect(items.at(-1)?.text).toContain("Hello world");
	});
});
