import { describe, expect, it } from "bun:test";
import { pricePerBase, rankPacks } from "@/lib/calculators/unit-price";

describe("unit price", () => {
	it("compares grams with kilograms", () => {
		const ranked = rankPacks([
			{ index: 0, pack: { price: 4, count: 1, size: 450, unit: "g" } },
			{ index: 1, pack: { price: 7.2, count: 1, size: 1, unit: "kg" } },
		]);
		expect(ranked[0].index).toBe(1);
		expect(ranked[0].perBase * 100).toBeCloseTo(0.72, 10);
		expect(ranked[1].extraPercent).toBeCloseTo(23.457, 3);
	});
	it("handles multipacks and US units", () => {
		// 12 cans of 12 fl oz = 144 fl oz.
		expect(pricePerBase({ price: 7.2, count: 12, size: 12, unit: "floz" }) * 29.5735295625).toBeCloseTo(0.05, 10);
		expect(pricePerBase({ price: 5, count: 1, size: 1, unit: "lb" }) * 453.59237).toBeCloseTo(5, 10);
		expect(pricePerBase({ price: 16, count: 1, size: 1, unit: "lb" })).toBeCloseTo(pricePerBase({ price: 1, count: 1, size: 1, unit: "oz" }), 12);
	});
});
