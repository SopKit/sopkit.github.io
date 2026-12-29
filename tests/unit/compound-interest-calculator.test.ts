import { describe, expect, test } from "bun:test";
import { compound } from "../../src/lib/calculators/compound";

const base = { principal: 10000, annualPercent: 7, years: 10, compoundsPerYear: 12, addition: 0, additionsPerYear: 12, timing: "end" as const };

describe("compound interest", () => {
	test("frequency of a single deposit", () => {
		for (const [n, value] of [[1, 19671.51], [2, 19897.89], [4, 20015.97], [12, 20096.61], [365, 20136.18]])
			expect(compound({ ...base, compoundsPerYear: n }).value).toBeCloseTo(value, 2);
		// ₹1 lakh at 8% compounded quarterly for 5 years, the bank FD convention.
		expect(compound({ ...base, principal: 100000, annualPercent: 8, years: 5, compoundsPerYear: 4 }).value).toBeCloseTo(148594.74, 2);
	});
	test("monthly additions match a month-by-month loop", () => {
		expect(compound({ ...base, addition: 100 }).value).toBeCloseTo(37405.09, 2);
		expect(compound({ ...base, addition: 100, timing: "start" }).value).toBeCloseTo(37506.06, 2);
		expect(compound({ ...base, addition: 500 }).value).toBeCloseTo(106639.02, 2);
	});
	test("additions on another schedule earn their share of the yearly growth", () => {
		expect(compound({ ...base, compoundsPerYear: 1, addition: 100 }).value).toBeCloseTo(36776.69, 2);
	});
	test("totals, part years and 0%", () => {
		const r = compound({ ...base, addition: 100 });
		expect(r.paidIn).toBe(22000);
		expect(r.interest).toBeCloseTo(15405.09, 2);
		expect(r.effectivePercent).toBeCloseTo(7.22901, 5);
		expect(compound({ ...base, annualPercent: 0, addition: 100 }).value).toBe(22000);
		const half = compound({ ...base, years: 2.5, addition: 1000, additionsPerYear: 1 });
		expect(half.paidIn).toBe(12000);
		expect(half.rows.map((x) => x.years)).toEqual([1, 2, 2.5]);
	});
});
