import { expect, it } from "bun:test";
import { macroGrams } from "@/lib/health/body-metrics";

it("turns calories into grams at 4, 4 and 9 kcal", () => {
	const g = macroGrams(2000, { carbs: 40, protein: 30, fat: 30 });
	expect(g.carbs).toBe(200);
	expect(g.protein).toBe(150);
	expect(g.fat).toBeCloseTo(66.667, 3);
});

it("gives back the calories it was given", () => {
	const g = macroGrams(1830, { carbs: 5, protein: 25, fat: 70 });
	expect(g.carbs * 4 + g.protein * 4 + g.fat * 9).toBeCloseTo(1830, 8);
});
