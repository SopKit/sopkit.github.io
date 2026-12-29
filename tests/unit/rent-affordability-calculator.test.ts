import { describe, expect, it } from "bun:test";
import { checkRent, rentBudgets } from "@/lib/calculators/rent-affordability";

describe("rent budgets", () => {
	it("treats every share the same way, so a higher share never gives a lower rent", () => {
		expect(rentBudgets(5000, 500)).toEqual([
			{ share: 25, rentOnly: 1250, afterDebts: 750 },
			{ share: 30, rentOnly: 1500, afterDebts: 1000 },
			{ share: 40, rentOnly: 2000, afterDebts: 1500 },
		]);
	});

	it("never goes below zero", () => {
		expect(rentBudgets(1000, 900).every((b) => b.afterDebts === 0)).toBe(true);
	});
});

describe("checking a rent", () => {
	it("gives the share of income and the income that makes it 30%", () => {
		const r = checkRent(1800, 5000, 500);
		expect(r.rentShare).toBeCloseTo(36, 8);
		expect(r.rentAndDebtShare).toBeCloseTo(46, 8);
		expect(r.leftOver).toBe(2700);
		expect(r.incomeFor30).toBe(72_000);
		expect((1800 * 12) / 72_000).toBeCloseTo(0.3, 10);
	});
});
