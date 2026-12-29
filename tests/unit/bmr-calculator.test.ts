import { describe, expect, it } from "bun:test";
import { LIMITS, checkRange, cmToFeetInches, feetInchesToCm, harrisBenedictRevised, kgToLb, lbToKg, mifflinStJeor } from "@/lib/health/body-metrics";

describe("BMR equations", () => {
	it("Mifflin-St Jeor, worked by hand", () => {
		// 700 + 1093.75 - 125 + 5 and 600 + 1031.25 - 150 - 161.
		expect(mifflinStJeor("male", 70, 175, 25)).toBeCloseTo(1673.75, 10);
		expect(mifflinStJeor("female", 60, 165, 30)).toBeCloseTo(1320.25, 10);
	});
	it("puts 166 kcal between men and women of the same size", () => {
		expect(mifflinStJeor("male", 70, 175, 40) - mifflinStJeor("female", 70, 175, 40)).toBe(166);
	});
	it("Harris-Benedict as revised in 1984, worked by hand", () => {
		// 88.362 + 937.79 + 839.825 - 141.925 and 447.593 + 554.82 + 511.17 - 129.9.
		expect(harrisBenedictRevised("male", 70, 175, 25)).toBeCloseTo(1724.052, 6);
		expect(harrisBenedictRevised("female", 60, 165, 30)).toBeCloseTo(1383.683, 6);
	});
});

describe("units and limits", () => {
	it("converts both ways", () => {
		expect(lbToKg(154.3)).toBeCloseTo(69.989, 3);
		expect(kgToLb(70)).toBeCloseTo(154.324, 3);
		expect(feetInchesToCm(5, 9)).toBeCloseTo(175.26, 10);
		expect(cmToFeetInches(175)).toEqual({ feet: 5, inches: 8.9 });
		expect(cmToFeetInches(182.8)).toEqual({ feet: 6, inches: 0 });
	});
	it("refuses values no adult has", () => {
		const weight = (v: number) => checkRange(v, LIMITS.weightKg, "empty", "outside");
		expect([Number.NaN, 0, -5, 7, 700, 70].map(weight)).toEqual(["empty", "empty", "outside", "outside", "outside", null]);
	});
});
