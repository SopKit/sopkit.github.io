import { describe, expect, test } from "bun:test";
import { PDFDocument, StandardFonts } from "pdf-lib";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import * as worker from "pdfjs-dist/legacy/build/pdf.worker.mjs";
import type { PdfDocument, PdfJs } from "../../src/lib/pdf/page-text";
import { blocksToHtml, blocksToMarkdown, type MarkupBlock, pdfToHtml, pdfToMarkdown } from "../../src/lib/pdf/pdf-to-markup";

// The site loads the worker from its own address, which does not exist in a test.
(globalThis as { pdfjsWorker?: unknown }).pdfjsWorker = worker;

/** A heading, a paragraph over three lines with a hyphen, a list and a table without lines. */
async function sample(): Promise<PdfDocument> {
	const pdf = await PDFDocument.create();
	const font = await pdf.embedFont(StandardFonts.Helvetica);
	const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
	const page = pdf.addPage([595, 842]);
	const write = (text: string, x: number, y: number, size = 11, face = font) => page.drawText(text, { x, y, size, font: face });
	write("Library rules", 60, 780, 22, bold);
	write("The reading room opens at nine in the morning and closes at eight in the eve-", 60, 740);
	write("ning on every working day. Members may borrow four books at one time and keep", 60, 725);
	write("them for fourteen days.", 60, 710);
	write("- Lost card: 50", 60, 680);
	write("- Late book: 2.50", 60, 665);
	for (const [r, [item, stock, price]] of [["Item", "Stock", "Price"], ["Pen", "", "10.50"], ["Desk lamp", "3", "1,250.00"], ["Marker", "12", "4.00"]].entries()) {
		const y = 620 - r * 18;
		write(item, 60, y);
		if (stock) write(stock, 260 - font.widthOfTextAtSize(stock, 11), y);
		write(price, 380 - font.widthOfTextAtSize(price, 11), y);
	}
	pdf.addPage([595, 842]).drawText("Second page of the rules.", { x: 60, y: 780, size: 11, font });
	return (await pdfjs.getDocument({ data: await pdf.save(), useSystemFonts: true, verbosity: 0 }).promise) as unknown as PdfDocument;
}
const lib = pdfjs as unknown as PdfJs;

describe("pdf-to-markdown", () => {
	test("finds headings, joined paragraphs, lists and tables", async () => {
		const items = await pdfToMarkdown(await sample(), lib, [0, 1], "rules", "A comment with the page number");
		const text = items[items.length - 1].text ?? "";
		expect(text).toContain("# Library rules\n");
		expect(text).toContain("closes at eight in the evening on every working day. Members may borrow four books at one time and keep them for fourteen days.");
		expect(text).toContain("- Lost card: 50\n- Late book: 2.50");
		expect(text).toContain("| Item | Stock | Price |\n| --- | ---: | ---: |\n| Pen |  | 10.50 |\n| Desk lamp | 3 | 1,250.00 |\n| Marker | 12 | 4.00 |");
		expect(text).toContain("<!-- Page 2 -->");
		expect(items[items.length - 1].name).toBe("rules.md");
	});

	test("protects only the signs that Markdown would read", () => {
		const paragraph = (text: string): MarkupBlock => ({ type: "paragraph", spans: [{ text, bold: false, italic: false }] });
		expect(blocksToMarkdown([paragraph("file_name_v2 costs 45.00 (net)")])).toBe("file_name_v2 costs 45.00 (net)");
		expect(blocksToMarkdown([paragraph("a *star* and <tag>")])).toBe("a \\*star\\* and \\<tag>");
		expect(blocksToMarkdown([paragraph("# not a heading")])).toBe("\\# not a heading");
		expect(blocksToMarkdown([{ type: "table", rows: [["a|b", "c"], ["1", "2"]] }])).toContain("a\\|b");
	});
});

describe("pdf-to-html", () => {
	test("writes a page with real elements", async () => {
		const [item] = (await pdfToHtml(await sample(), lib, [0], "rules")).slice(-1);
		const html = item.text ?? item.html ?? "";
		expect(html).toContain("<h1>Library rules</h1>");
		expect(html).toContain("<li>Lost card: 50</li>");
		expect(html).toMatch(/<td>Pen<\/td><td class="number"><\/td><td class="number">10\.50<\/td>/);
		expect(html).toContain("<title>");
	});

	test("escapes text and link addresses", () => {
		const html = blocksToHtml([{ type: "paragraph", spans: [{ text: "<b> & \"x\"", bold: false, italic: false }, { text: "go", bold: true, italic: false, url: "https://example.org/?a=1&b=2" }] }]);
		expect(html).toContain("&lt;b&gt; &amp;");
		expect(html).toContain('href="https://example.org/?a=1&amp;b=2"');
	});
});
