import { describe, expect, test } from "bun:test";
import { compactRanges, describeSize, paperName, summariseSizes, visibleBox } from "@/lib/pdf/page-size";

describe("PDF page sizes", () => {
	test("names ISO 216 and US papers in either orientation", () => {
		// A4 is 210 × 297 mm, which writers store as 595.28 × 841.89 pt or round to 595 × 842.
		expect(paperName(595.28, 841.89)).toBe("A4");
		expect(paperName(842, 595)).toBe("A4");
		// 1 inch is 72 pt: Letter 8.5 × 11 in, Legal 8.5 × 14 in, Tabloid 11 × 17 in.
		expect(paperName(8.5 * 72, 11 * 72)).toBe("Letter");
		expect(paperName(14 * 72, 8.5 * 72)).toBe("Legal");
		expect(paperName(11 * 72, 17 * 72)).toBe("Tabloid");
		expect(paperName((176 * 72) / 25.4, (250 * 72) / 25.4)).toBe("B5");
		expect(paperName(960, 540)).toBe("Custom");
	});

	test("converts points to millimetres and inches", () => {
		expect(describeSize({ width: 612, height: 792 })).toBe(
			"Letter Portrait · 215.9 × 279.4 mm · 8.50 × 11.00 in · 612.00 × 792.00 pt",
		);
	});

	test("groups pages so the odd one out is visible", () => {
		const a4 = { width: 595.28, height: 841.89 };
		expect(
			summariseSizes([
				{ page: 1, ...a4 },
				{ page: 2, width: 792, height: 612 },
				{ page: 3, ...a4 },
				{ page: 4, ...a4 },
			]),
		).toEqual([
			"3 × A4 Portrait, 210.0 × 297.0 mm (pages 1, 3-4)",
			"1 × Letter Landscape, 279.4 × 215.9 mm (page 2)",
		]);
		expect(compactRanges([5, 1, 2, 3, 9])).toBe("1-3, 5, 9");
	});

	test("clips the crop box to the media box", () => {
		const media = { x: 0, y: 0, width: 612, height: 792 };
		expect(visibleBox(media, { x: 36, y: 36, width: 540, height: 720 })).toEqual({ x: 36, y: 36, width: 540, height: 720 });
		expect(visibleBox(media, { x: -10, y: -10, width: 700, height: 900 })).toEqual(media);
		expect(visibleBox(media, { x: 900, y: 900, width: 10, height: 10 })).toEqual(media);
	});
});
