import { describe, expect, test } from "bun:test";
import { PDFDict, PDFDocument, PDFName } from "pdf-lib";
import { grayLevel, recolorPages, toGrayBytes } from "@/lib/pdf/page-colors";

describe("gray values", () => {
	test("use the PDF luminosity weights 0.30, 0.59 and 0.11", () => {
		// 255 x 0.30 = 76.5, 255 x 0.59 = 150.45, 255 x 0.11 = 28.05
		expect([grayLevel(255, 0, 0), grayLevel(0, 255, 0), grayLevel(0, 0, 255)]).toEqual([77, 150, 28]);
		expect([grayLevel(0, 0, 0), grayLevel(128, 128, 128), grayLevel(255, 255, 255)]).toEqual([0, 128, 255]);
	});
	test("one byte per pixel", () => {
		expect([...toGrayBytes(new Uint8Array([255, 255, 255, 255, 0, 255, 0, 255]))]).toEqual([255, 150]);
	});
});

describe("recoloring without pictures", () => {
	const build = async () => {
		const pdf = await PDFDocument.create();
		for (let i = 0; i < 2; i++) pdf.addPage([300, 400]).drawText("Red text");
		return pdf;
	};
	const blendMode = (pdf: PDFDocument, page: number) => {
		const states = pdf.getPage(page).node.normalizedEntries().ExtGState;
		return states.keys().map((key) => String(states.lookup(key, PDFDict).lookup(PDFName.of("BM"))));
	};
	test("grayscale lays a Saturation layer over the chosen pages only", async () => {
		const pdf = await build();
		recolorPages(pdf, [1], "grayscale");
		expect(blendMode(pdf, 0)).toEqual([]);
		expect(blendMode(pdf, 1)).toEqual(["/Saturation"]);
	});
	test("inverting paints white paper first, or empty areas would stay white", async () => {
		const pdf = await build();
		recolorPages(pdf, [0], "invert");
		expect(blendMode(pdf, 0)).toEqual(["/Difference"]);
		expect(String(pdf.getPage(0).node.normalizedEntries().Contents?.lookup(0))).toContain("q 1 1 1 rg -4 -4 308 408 re f Q");
	});
	test("page size and count stay the same", async () => {
		const pdf = await build();
		recolorPages(pdf, [0, 1], "grayscale");
		const again = await PDFDocument.load(await pdf.save());
		expect(again.getPages().map((page) => page.getSize())).toEqual([{ width: 300, height: 400 }, { width: 300, height: 400 }]);
	});
});
