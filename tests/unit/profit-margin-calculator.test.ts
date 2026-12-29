import { describe, expect, it } from "bun:test";
import { marginFrom, priceForMargin, priceForMarkup } from "@/lib/calculators/margin";

describe("profit margin", () => {
	it("gives 60% margin and 150% markup for 40 sold at 100", () => {
		expect(marginFrom(40, 100)).toEqual({ grossProfit: 60, grossMargin: 60, markup: 150, netProfit: 60, netMargin: 60 });
	});
	it("takes other costs off", () => {
		const r = marginFrom(40, 100, 15);
		expect(r.netProfit).toBe(45);
		expect(r.netMargin).toBe(45);
	});
	it("handles a loss and a free item", () => {
		expect(marginFrom(12, 10)).toMatchObject({ grossProfit: -2, grossMargin: -20 });
		expect(marginFrom(0, 10)).toMatchObject({ grossMargin: 100, markup: null });
	});
	it("finds prices", () => {
		expect(priceForMargin(40, 50)).toBe(80);
		expect(priceForMarkup(40, 50)).toBe(60);
	});
});
