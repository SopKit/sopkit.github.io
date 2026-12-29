import { describe, expect, it } from "bun:test";
import { amortize, loanForPayment, monthlyPayment } from "@/lib/calculators/loans";

describe("mortgage payment", () => {
	it("matches the CFPB sample loan estimate: $162,000 at 3.875% for 30 years is $761.78", () => {
		expect(monthlyPayment(162_000, 3.875, 360)).toBeCloseTo(761.78, 2);
	});

	it("splits a zero-interest loan evenly", () => {
		expect(monthlyPayment(12_000, 0, 24)).toBe(500);
	});

	it("inverts to the loan a payment supports", () => {
		expect(loanForPayment(monthlyPayment(240_000, 6.5, 360), 6.5, 360)).toBeCloseTo(240_000, 4);
		expect(loanForPayment(500, 0, 24)).toBe(12_000);
	});
});

describe("mortgage schedule", () => {
	it("follows a two-payment loan worked by hand", () => {
		// 1,000 at 12% a year is 1% a month. Payment = 1000 × 0.01 ÷ (1 − 1.01^-2) = 507.51.
		// Interest: 10.00, then 1% of 502.49 = 5.02.
		const plan = amortize(1000, 12, 2);
		expect(plan.payment).toBeCloseTo(507.51, 2);
		expect(plan.totalInterest).toBeCloseTo(15.02, 2);
		expect(plan.years).toHaveLength(1);
		expect(plan.years[0].balance).toBeCloseTo(0, 6);
	});

	it("pays the whole loan and totals agree with payment × months", () => {
		const plan = amortize(240_000, 6.5, 360);
		expect(plan.months).toBe(360);
		expect(plan.years).toHaveLength(30);
		expect(plan.years.reduce((sum, y) => sum + y.principal, 0)).toBeCloseTo(240_000, 4);
		expect(plan.totalPaid).toBeCloseTo(plan.payment * 360, 4);
	});

	it("finishes early with an extra payment and never overpays", () => {
		// 1,200 with no interest over 12 months is 100 a month; 100 extra halves the time.
		const plan = amortize(1200, 0, 12, 100);
		expect(plan.months).toBe(6);
		expect(plan.totalPaid).toBe(1200);
		expect(amortize(240_000, 6.5, 360, 200).totalInterest).toBeLessThan(amortize(240_000, 6.5, 360).totalInterest);
	});
});
