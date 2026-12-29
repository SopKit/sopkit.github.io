import { describe, expect, it } from "bun:test";
import { blendDistanceInches, displayMetrics, standardName } from "@/lib/units/display-metrics";

describe("display metrics", () => {
	it("matches published pixel densities", () => {
		// 27 in 4K: 163 PPI. Apple lists 460 ppi for the 6.1 in 2556 x 1179 iPhone 15;
		// its true diagonal is 6.12 in.
		expect(displayMetrics(3840, 2160, 27).ppi).toBeCloseTo(163.18, 2);
		expect(Math.round(displayMetrics(1179, 2556, 6.12).ppi)).toBe(460);
		// 96 x 96 px on a square of 1 in: the diagonal is the square root of 2.
		expect(displayMetrics(96, 96, Math.SQRT2).ppi).toBeCloseTo(96, 10);
	});

	it("rebuilds the diagonal from the sides", () => {
		const m = displayMetrics(2560, 1440, 27);
		expect(Math.hypot(m.widthInches, m.heightInches)).toBeCloseTo(27, 10);
		expect(m.pitchMm).toBeCloseTo(25.4 / m.ppi, 12);
		expect(m.megapixels).toBe(3.6864);
	});

	it("puts one arcminute at 3438 pixels' distance", () => {
		// cot(1/60 degree) = 3437.75
		expect(blendDistanceInches(1)).toBeCloseTo(3437.75, 2);
	});

	it("names common sizes in both orientations", () => {
		expect(standardName(1920, 1080)).toBe("Full HD, 1080p");
		expect(standardName(1080, 1920)).toBe("Full HD, 1080p");
		expect(standardName(1366, 768)).toBeNull();
	});
});
