import { describe, expect, it } from "bun:test";
import { dishCost, ingredientCost, periodFoodCost, priceForTarget } from "@/lib/calculators/food-cost";

describe("food cost", () => {
	it("costs a dish from pack prices", () => {
		const batch = ingredientCost({ packPrice: 2.4, packSize: 1000, used: 500 }) + ingredientCost({ packPrice: 3.6, packSize: 2500, used: 1000 }) + ingredientCost({ packPrice: 18, packSize: 1000, used: 120 }) + 1.2;
		expect(batch).toBeCloseTo(6, 10);
		const r = dishCost(batch, 4, 9.5);
		expect(r.perPortion).toBeCloseTo(1.5, 10);
		expect(r.foodCostPercent).toBeCloseTo(15.789, 3);
		expect(priceForTarget(1.5, 30)).toBeCloseTo(5, 10);
	});
	it("works out a month from stock counts", () => {
		expect(periodFoodCost(4000, 9500, 3500, 32000)).toEqual({ used: 10000, percent: 31.25 });
	});
});
