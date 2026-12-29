import { describe, expect, test } from "bun:test";
import { compareRegimes, roundToTen, type TaxInput } from "../../src/lib/calculators/income-tax-compare";

const input = (over: Partial<TaxInput>): TaxInput => ({
	salary: 0, otherIncome: 0, age: "under-60", investments: 0, nps: 0, healthInsurance: 0, hraExemption: 0, homeLoanInterest: 0, professionalTax: 0, otherDeductions: 0, ...over,
});

// Expected figures were worked out separately from the slabs in decimal arithmetic.
describe("old and new regime, 2026-27", () => {
	test("tax and crossing point at different incomes", () => {
		for (const [salary, deductions, newTax, oldTax, crossing] of [
			[1500000, 297500, 97500, 164580, 543726],
			[1200000, 225000, 0, 101400, 649996],
			[1275000, 0, 0, 187200, 724996],
			[1300000, 0, 26000, 195000, 687476],
			[2000000, 697500, 192400, 195780, 708316],
			[5200000, 0, 1253200, 1521000, 508316],
			[6000000, 175000, 1552980, 1767480, 769246],
			[10200000, 0, 3081520, 3373500, 546196],
			[60000000, 0, 22824750, 25357880, 5926266],
			[1500000, 850000, 97500, 33800, 543726],
		]) {
			const r = compareRegimes(input({ salary, otherDeductions: deductions }));
			expect([r.new.payable, r.old.payable, r.breakEvenDeductions]).toEqual([newTax, oldTax, crossing]);
			expect(r.better).toBe(newTax < oldTax ? "new" : "old");
		}
	});
	test("no winner when both are zero", () => {
		const r = compareRegimes(input({ salary: 500000 }));
		expect(r.better).toBe("same");
		expect(r.breakEvenDeductions).toBe(0);
	});
	test("age band and income without a standard deduction", () => {
		const r = compareRegimes(input({ salary: 1000000, otherIncome: 50000, age: "60-79", investments: 150000 }));
		expect(r.old.payable).toBe(83200);
		expect(r.new.payable).toBe(0);
		// No salary, so no standard deduction: ₹12,10,000 is 10,000 above the rebate line.
		expect(compareRegimes(input({ otherIncome: 1210000 })).new.payable).toBe(10400);
	});
	test("each deduction stops at its legal limit", () => {
		const r = compareRegimes(input({ salary: 3000000, investments: 200000, nps: 80000, healthInsurance: 150000, homeLoanInterest: 300000, professionalTax: 9000 }));
		expect(r.old.deductions).toBe(150000 + 50000 + 100000 + 200000 + 2500);
	});
	test("rounding to ten rupees drops paise first", () => {
		expect(roundToTen(1234.99)).toBe(1230);
		expect(roundToTen(1235)).toBe(1240);
	});
});
