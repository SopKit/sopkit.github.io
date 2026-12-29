import { describe, expect, test } from "bun:test";
import { bandIndex, normalWeightRange, roundedBmi } from "@/lib/health/bmi";

describe("BMI", () => {
	test("reads one number on both scales", () => {
		const value = roundedBmi(70, 170);
		expect(value).toBe(24.2);
		expect([bandIndex(value, "who"), bandIndex(value, "india")]).toEqual([1, 2]);
	});
	test("the band agrees with the number shown at the edges", () => {
		expect(roundedBmi(72.13, 170)).toBe(25);
		expect(bandIndex(25, "who")).toBe(2);
		expect(bandIndex(24.9, "who")).toBe(1);
		expect(bandIndex(22.9, "india")).toBe(1);
		expect(bandIndex(18.4, "who")).toBe(0);
		expect(bandIndex(30, "who")).toBe(3);
	});
	test("both ends of the normal range really are normal", () => {
		for (const scale of ["who", "india"] as const) {
			const { low, high } = normalWeightRange(170, scale);
			expect(bandIndex(roundedBmi(low, 170), scale)).toBe(1);
			expect(bandIndex(roundedBmi(high, 170), scale)).toBe(1);
			expect(bandIndex(roundedBmi(high + 0.3, 170), scale)).toBe(2);
		}
	});
});
