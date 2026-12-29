import { describe, expect, test } from "bun:test";
import { PDFDocument } from "pdf-lib";
import { runHeaderFooter } from "@/lib/pdf/page-marks";

const file = async (pages: number) => {
	const pdf = await PDFDocument.create();
	for (let i = 0; i < pages; i++) pdf.addPage([595.28, 841.89]);
	return new File([(await pdf.save()) as BlobPart], "Annual report.pdf");
};
const values = { header: "{file}", footer: "Page {n} of {total}", headerAlign: "left" as const, footerAlign: "center" as const, date: "1 March 2026", pages: "", size: 10, margin: 24, color: "#29364a" };

/** Text drawn by pdf-lib, read back from the uncompressed content streams as hex strings. */
async function drawnText(blob: Blob): Promise<string[]> {
	const { decodePDFRawStream, PDFRawStream } = await import("pdf-lib");
	const pdf = await PDFDocument.load(await blob.arrayBuffer());
	return pdf.getPages().map((page) => {
		const contents = page.node.normalizedEntries().Contents;
		let text = "";
		for (let i = 0; i < (contents?.size() ?? 0); i++) {
			const stream = contents?.lookup(i);
			if (stream instanceof PDFRawStream) text += new TextDecoder("latin1").decode(decodePDFRawStream(stream).decode());
		}
		return [...text.matchAll(/<([0-9A-F]+)> Tj/g)].map((m) => Buffer.from(m[1], "hex").toString("latin1")).join("|");
	});
}

describe("headers and footers", () => {
	test("codes are filled in on every page", async () => {
		const [out] = await runHeaderFooter({ ...values, files: [await file(3)] });
		expect(out.name).toBe("Annual report-header-and-footer.pdf");
		expect(await drawnText(out.blob as Blob)).toEqual([1, 2, 3].map((n) => `Annual report|Page ${n} of 3`));
	});
	test("a page range leaves the cover alone", async () => {
		const [out] = await runHeaderFooter({ ...values, header: "Draft, {date}", footer: "", pages: "2-", files: [await file(3)] });
		expect(await drawnText(out.blob as Blob)).toEqual(["", "Draft, 1 March 2026", "Draft, 1 March 2026"]);
		expect(out.text).toContain("header to 2 of 3 pages");
	});
	test("nothing to print is an error, and so is a script the font lacks", async () => {
		await expect(runHeaderFooter({ ...values, header: " ", footer: "", files: [await file(1)] })).rejects.toThrow("Type a header");
		await expect(runHeaderFooter({ ...values, header: "वार्षिक", files: [await file(1)] })).rejects.toThrow("does not have");
	});
});
