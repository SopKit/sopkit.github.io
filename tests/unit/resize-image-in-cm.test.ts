import { describe, expect, test } from "bun:test";
import {
	bestQualityUnder,
	convertLength,
	coverCrop,
	effectiveDpi,
	formatLength,
	fromPixels,
	parseLength,
	sizeProblem,
	toPixels,
} from "../../src/lib/image/print-size";

describe("paper size to pixels", () => {
	// Published pixel sizes: 2 x 2 inch at 300 DPI is 600 x 600; 35 x 45 mm at 300 DPI is 413 x 531;
	// A4 (210 x 297 mm) at 300 DPI is 2480 x 3508 and at 72 DPI 595 x 842.
	test("matches the usual print tables", () => {
		expect(toPixels(2, "inch", 300)).toBe(600);
		expect([toPixels(35, "mm", 300), toPixels(45, "mm", 300)]).toEqual([413, 531]);
		expect([toPixels(3.5, "cm", 300), toPixels(4.5, "cm", 300)]).toEqual([413, 531]);
		expect([toPixels(21, "cm", 300), toPixels(29.7, "cm", 300)]).toEqual([2480, 3508]);
		expect([toPixels(210, "mm", 72), toPixels(297, "mm", 72)]).toEqual([595, 842]);
	});

	test("converts between units and back", () => {
		expect(convertLength(1, "inch", "cm", 300)).toBeCloseTo(2.54, 10);
		expect(convertLength(35, "mm", "cm", 72)).toBeCloseTo(3.5, 10);
		expect(convertLength(600, "px", "inch", 300)).toBe(2);
		expect(fromPixels(300, "cm", 300)).toBeCloseTo(2.54, 10);
		expect(formatLength(3.5000001, "cm")).toBe("3.5");
		expect(formatLength(413.4, "px")).toBe("413");
	});

	test("reads a decimal comma and rejects words", () => {
		expect(parseLength("4,5")).toBe(4.5);
		expect(parseLength(" 12 ")).toBe(12);
		for (const bad of ["", "abc", "1.2.3", "-4", "1e5"]) expect(parseLength(bad)).toBeNaN();
	});

	test("stops sizes a canvas cannot hold", () => {
		expect(sizeProblem({ width: 2480, height: 3508 })).toBeNull();
		expect(sizeProblem({ width: 20000, height: 10 })).toContain("20,000 × 10");
	});
});

describe("cropping", () => {
	test("a 4:3 landscape photo cut to 2 x 2 keeps the full height", () => {
		expect(coverCrop({ width: 1200, height: 900 }, { width: 600, height: 600 })).toEqual({ x: 150, y: 0, width: 900, height: 900, cuts: "sides" });
		expect(coverCrop({ width: 1200, height: 900 }, { width: 600, height: 600 }, 0).x).toBe(0);
		expect(coverCrop({ width: 1200, height: 900 }, { width: 600, height: 600 }, 1).x).toBe(300);
	});
	test("reports no cut when the shapes match", () => {
		expect(coverCrop({ width: 1200, height: 900 }, { width: 400, height: 300 }).cuts).toBeNull();
	});
	test("a 300 px wide photo printed at 600 px holds half the DPI", () => {
		expect(effectiveDpi(300, 600, 300)).toBe(150);
	});
});

describe("file size limit", () => {
	const encoder = (sizeAt: (q: number) => number) => {
		const calls: number[] = [];
		return { calls, encode: async (q: number) => (calls.push(q), { data: q, size: sizeAt(q) }) };
	};
	test("returns the highest quality that fits", async () => {
		const { encode, calls } = encoder((q) => q * 100);
		const best = await bestQualityUnder(encode, 6349);
		expect(best).toEqual({ data: 63, size: 6300, quality: 63, fits: true });
		expect(calls.length).toBeLessThanOrEqual(10);
	});
	test("keeps the default quality when there is room or no limit", async () => {
		expect((await bestQualityUnder(encoder((q) => q).encode, 1000)).quality).toBe(92);
		expect((await bestQualityUnder(encoder((q) => q * 1e6).encode, null)).quality).toBe(92);
	});
	test("says so when even the lowest quality is too big", async () => {
		expect(await bestQualityUnder(encoder((q) => 5000 + q).encode, 5000)).toEqual({ data: 1, size: 5001, quality: 1, fits: false });
	});
});
