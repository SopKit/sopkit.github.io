import { describe, expect, it } from "bun:test";
import { homeLoanEligibility, ltvLimit } from "@/lib/calculators/loans";

const LAKH = 100_000;
const base = { monthlyIncome: 80_000, existingEmis: 10_000, emiSharePercent: 50, annualPercent: 8, years: 20, propertyPrice: 0 };

describe("RBI loan-to-value limit", () => {
	it("applies 90, 80 and 75 percent by loan size", () => {
		expect(ltvLimit(20 * LAKH)).toBeCloseTo(18 * LAKH, 4);
		expect(ltvLimit(50 * LAKH)).toBeCloseTo(40 * LAKH, 4);
		expect(ltvLimit(200 * LAKH)).toBeCloseTo(150 * LAKH, 4);
	});

	it("stops at the slab edge where the next slab would allow less", () => {
		// 90% of 35 lakh is 31.5 lakh, above the first slab; 80% is 28 lakh, below the second.
		expect(ltvLimit(35 * LAKH)).toBe(30 * LAKH);
		// 80% of 98 lakh is 78.4 lakh; 75% is 73.5 lakh.
		expect(ltvLimit(98 * LAKH)).toBe(75 * LAKH);
	});
});

describe("home loan eligibility", () => {
	it("divides the spare EMI by the EMI per lakh", () => {
		// Published EMI at 8% for 20 years is ₹836.44 per lakh, so ₹30,000 supports 35.87 lakh.
		const r = homeLoanEligibility(base);
		expect(r.emiRoom).toBe(30_000);
		expect(r.loan / LAKH).toBeCloseTo(30_000 / 836.44, 2);
		expect(r.limitedBy).toBe("income");
		expect(r.emi).toBeCloseTo(30_000, 6);
	});

	it("lets a cheaper property set the limit and lowers the EMI with it", () => {
		const r = homeLoanEligibility({ ...base, propertyPrice: 40 * LAKH });
		expect(r.limitedBy).toBe("property");
		expect(r.loan).toBe(32 * LAKH);
		expect(r.emi).toBeCloseTo(32 * 836.44, 0);
	});

	it("gives nothing when existing EMIs use up the share", () => {
		const r = homeLoanEligibility({ ...base, existingEmis: 45_000 });
		expect(r.emiRoom).toBe(0);
		expect(r.loan).toBe(0);
	});
});
