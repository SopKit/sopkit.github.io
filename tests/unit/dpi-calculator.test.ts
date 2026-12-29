import { describe, expect, it } from "bun:test";
import { pixelsNeeded, PRINT_SIZES, printDensity, printSizeInches, sharpFromCm } from "@/lib/units/print-dimensions";

describe("print size and pixels", () => {
	it("divides pixels by DPI", () => {
		expect(printSizeInches({ width: 3000, height: 2000 }, 300)).toEqual({ width: 10, height: 2000 / 300 });
	});

	it("gives the published pixel sizes for paper", () => {
		// ISO 216 A4 is 210 x 297 mm: 2480 x 3508 px at 300 DPI, 1240 x 1754 at 150.
		expect(pixelsNeeded({ width: 210, height: 297 }, "mm", 300)).toEqual({ width: 2480, height: 3508 });
		expect(pixelsNeeded({ width: 210, height: 297 }, "mm", 150)).toEqual({ width: 1240, height: 1754 });
		expect(pixelsNeeded({ width: 4, height: 6 }, "in", 300)).toEqual({ width: 1200, height: 1800 });
		expect(pixelsNeeded({ width: 2.54, height: 5.08 }, "cm", 300)).toEqual({ width: 300, height: 600 });
		expect(new Set(PRINT_SIZES.map((size) => size.id)).size).toBe(PRINT_SIZES.length);
	});
});

describe("density of a print", () => {
	it("is the same for filling and fitting when the shapes match", () => {
		expect(printDensity({ width: 1200, height: 1800 }, { width: 4, height: 6 }, "in")).toEqual({ fill: 300, fit: 300, sameShape: true, turned: false });
	});

	it("separates filling from fitting, and turns the paper", () => {
		// 3000 x 2000 on 8 x 10 in, turned to 10 x 8: 300 across, 250 down.
		expect(printDensity({ width: 3000, height: 2000 }, { width: 8, height: 10 }, "in")).toEqual({ fill: 250, fit: 300, sameShape: false, turned: true });
	});

	it("works in millimeters", () => {
		expect(printDensity({ width: 2100, height: 2970 }, { width: 210, height: 297 }, "mm").fill).toBeCloseTo(254, 6);
	});
});

it("places the one-arcminute distance for 300 DPI at about 29 cm", () => {
	// 1 / (300 x tan(1/60 degree)) = 11.459 in
	expect(sharpFromCm(300)).toBeCloseTo(29.106, 2);
	expect(sharpFromCm(150)).toBeCloseTo(2 * sharpFromCm(300), 9);
});
