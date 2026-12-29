import { describe, expect, it } from "bun:test";
import { IDEAL_WEIGHT_FORMULAS, bmi, bmiCategory, feetInchesToCm, idealWeight, weightAtBmi } from "@/lib/health/body-metrics";

const at = (sex: "male" | "female", feet: number, inches: number) => IDEAL_WEIGHT_FORMULAS.map((f) => idealWeight(f, sex, feetInchesToCm(feet, inches)));

describe("ideal weight formulas", () => {
	it("give their published results at 5 ft 10 in and 5 ft 4 in", () => {
		// Devine, Robinson, Miller, Hamwi: base + inches over 5 ft x slope.
		const men = at("male", 5, 10) as number[];
		[73, 71, 70.3, 75].forEach((v, i) => expect(men[i]).toBeCloseTo(v, 6));
		const women = at("female", 5, 4) as number[];
		[54.7, 55.8, 58.54, 54.3].forEach((v, i) => expect(women[i]).toBeCloseTo(v, 6));
	});
	it("start at 5 ft and have no answer below it", () => {
		expect(at("male", 5, 0)[0]).toBeCloseTo(50, 6);
		expect(at("female", 4, 11)).toEqual([null, null, null, null]);
	});
});

describe("BMI", () => {
	it("uses kg over metres squared and the WHO cut-offs", () => {
		expect(bmi(70, 175)).toBeCloseTo(22.857, 3);
		expect(weightAtBmi(18.5, 175)).toBeCloseTo(56.656, 3);
		expect([18.4, 18.5, 24.9, 25, 30].map(bmiCategory)).toEqual(["Underweight", "Healthy weight", "Healthy weight", "Overweight", "Obesity"]);
	});
});
