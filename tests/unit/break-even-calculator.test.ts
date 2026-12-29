import { describe, expect, it } from "bun:test";
import { breakEven, profitAt } from "@/lib/calculators/break-even";

describe("break-even", () => {
	it("follows fixed costs ÷ (price − variable cost)", () => {
		const r = breakEven(6000, 20, 50);
		expect(r).toMatchObject({ contribution: 30, contributionPercent: 60, units: 200, revenue: 10_000, profitAtUnits: 0 });
	});

	it("rounds units up and reports the revenue of those whole units", () => {
		// 10,000 ÷ 12 = 833.33, so 834 units bring in 16,680.
		const r = breakEven(10_000, 8, 20);
		expect(r?.units).toBe(834);
		expect(r?.revenue).toBe(16_680);
		expect(r?.profitAtUnits).toBe(8);
		expect(profitAt(833, 10_000, 8, 20)).toBe(-4);
	});

	it("does not add a unit because of decimal noise", () => {
		// 0.3 − 0.2 is 0.09999999999999998 in floating point; the answer is still 10 units.
		expect(breakEven(1, 0.2, 0.3)?.units).toBe(10);
	});

	it("adds a profit target", () => {
		// (6,000 + 3,000) ÷ 30 = 300
		expect(breakEven(6000, 20, 50, 3000)).toMatchObject({ targetUnits: 300, targetRevenue: 15_000 });
	});

	it("has no answer when the price does not cover the variable cost", () => {
		expect(breakEven(100, 5, 5)).toBeNull();
	});
});
