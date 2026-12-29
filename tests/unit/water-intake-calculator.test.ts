import { describe, expect, test } from "bun:test";
import { sweatLoss, waterByWeight, waterGuides } from "@/lib/health/water-intake";

describe("water", () => {
	test("guidelines", () => {
		expect(waterGuides("female").map((g) => [g.total, Number(g.drinks.toFixed(2))])).toEqual([[2.7, 2.16], [2, 1.6], [null, 2]]);
		expect(waterGuides("male")[0].drinks).toBeCloseTo(2.96, 10);
	});
	test("by weight and after exercise", () => {
		expect(waterByWeight(70)).toEqual({ low: 1.75, high: 2.1 });
		expect(sweatLoss(70, 69.2, 0.5)).toBeCloseTo(1.3, 10);
	});
});
