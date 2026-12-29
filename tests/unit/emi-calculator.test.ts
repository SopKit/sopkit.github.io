import { describe, expect, test } from "bun:test";
import { amortize } from "../../src/lib/calculators/loans";

// Reference values: the payment that leaves a zero balance, found by bisection over
// a month-by-month loop in decimal arithmetic, not by the EMI formula.
describe("EMI", () => {
	test("matches the month-by-month reference", () => {
		for (const [principal, rate, months, emi, interest] of [
			[1000000, 9, 240, 8997.26, 1159342],
			[800000, 9.5, 84, 13075.19, 298316],
			[500000, 11, 60, 10871.21, 152273],
			[1000000, 9, 180, 10142.67, 825680],
			[100000, 12, 12, 8884.88, 6619],
		]) {
			const loan = amortize(principal, rate, months);
			expect(loan.payment).toBeCloseTo(emi, 2);
			expect(Math.round(loan.totalInterest)).toBe(interest);
		}
	});
	test("yearly table: first year and an empty balance at the end", () => {
		const { years } = amortize(1000000, 9, 240);
		expect(years).toHaveLength(20);
		expect(Math.round(years[0].principal)).toBe(18727);
		expect(Math.round(years[0].interest)).toBe(89240);
		expect(Math.round(years[0].balance)).toBe(981273);
		expect(years[19].balance).toBeCloseTo(0, 4);
	});
	test("a 0% loan divides the amount", () => {
		expect(amortize(1000000, 0, 60).payment).toBeCloseTo(16666.67, 2);
		expect(amortize(1000000, 0, 60).totalInterest).toBe(0);
	});
});
