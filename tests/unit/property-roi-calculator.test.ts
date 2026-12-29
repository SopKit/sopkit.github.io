import { describe, expect, it } from "bun:test";
import { propertyReturn } from "@/lib/calculators/property-roi";

const cash = { price: 200_000, buyingCosts: 0, monthlyRent: 1000, emptyWeeks: 0, yearlyExpenses: 3000, loan: 0, loanRatePercent: 0, loanYears: 20 };

describe("property return", () => {
	it("works out gross and net yield by hand", () => {
		// 12,000 ÷ 200,000 = 6%; 9,000 ÷ 200,000 = 4.5%
		const r = propertyReturn(cash);
		expect(r.grossYield).toBeCloseTo(6, 10);
		expect(r.netYield).toBeCloseTo(4.5, 10);
		expect(r.cashOnCash).toBeCloseTo(4.5, 10);
	});

	it("takes empty weeks off the rent and adds buying costs to the outlay", () => {
		// 13 empty weeks leave three quarters of the rent: 9,000 − 3,000 = 6,000 over 240,000.
		const r = propertyReturn({ ...cash, emptyWeeks: 13, buyingCosts: 40_000 });
		expect(r.rentReceived).toBeCloseTo(9000, 8);
		expect(r.netYield).toBeCloseTo(2.5, 10);
		expect(r.grossYield).toBeCloseTo(6, 10);
	});

	it("measures the cash return against cash put in", () => {
		// Interest-free 100,000 over 20 years is 5,000 a year: 9,000 − 5,000 = 4,000 on 100,000.
		const r = propertyReturn({ ...cash, loan: 100_000 });
		expect(r.yearlyLoanPayments).toBeCloseTo(5000, 8);
		expect(r.cashFlow).toBeCloseTo(4000, 8);
		expect(r.cashOnCash).toBeCloseTo(4, 10);
		expect(propertyReturn({ ...cash, loan: 200_000 }).cashOnCash).toBeNull();
	});
});
