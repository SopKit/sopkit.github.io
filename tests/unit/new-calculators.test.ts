import { describe, expect, it } from "bun:test";
import { calculateHraExemption, hraSalaryPercent } from "@/lib/calculators/hra-exemption";
import { calculatePpf, validatePpfDeposit } from "@/lib/calculators/ppf";
import { calculateStepUpSip } from "@/lib/calculators/step-up-sip";
import { calculateCagr, futureValueAtCagr, yearsBetween } from "@/lib/calculators/cagr";

describe("HRA exemption", () => {
	it("gives Bengaluru 40% in FY 2025-26 and 50% from FY 2026-27", () => {
		expect(hraSalaryPercent("Bengaluru", "2025-26")).toBe(40);
		expect(hraSalaryPercent("Bengaluru", "2026-27")).toBe(50);
		expect(hraSalaryPercent("Mumbai", "2025-26")).toBe(50);
		expect(hraSalaryPercent("Other", "2026-27")).toBe(40);
	});

	it("takes the least of the three limits", () => {
		const base = { basic: 600000, da: 0, commission: 0, hraReceived: 300000, rentPaid: 360000, city: "Bengaluru" as const };
		const old = calculateHraExemption({ ...base, fy: "2025-26" });
		expect(old.limits.rentMinusTenPercent).toBe(300000);
		expect(old.limits.salaryPercent).toBe(240000);
		expect(old.exempt).toBe(240000);
		expect(old.taxable).toBe(60000);
		expect(old.binding).toBe("salaryPercent");
		const next = calculateHraExemption({ ...base, fy: "2026-27" });
		expect(next.exempt).toBe(300000);
		expect(next.taxable).toBe(0);
	});

	it("exempts nothing when rent is at or below 10% of salary", () => {
		const r = calculateHraExemption({ basic: 600000, da: 0, commission: 0, hraReceived: 120000, rentPaid: 60000, city: "Delhi", fy: "2026-27" });
		expect(r.exempt).toBe(0);
		expect(r.taxable).toBe(120000);
	});
});

describe("PPF", () => {
	it("matches the hand calculation for ₹1,50,000 a year at 7.1% for 15 years", () => {
		const r = calculatePpf(150000, 7.1);
		expect(r.years).toBe(15);
		expect(r.totalInvested).toBe(2250000);
		expect(Math.round(r.maturity)).toBe(4068209);
	});

	it("extends in 5-year blocks", () => {
		const r = calculatePpf(150000, 7.1, 1, true);
		expect(r.years).toBe(20);
		expect(Math.round(r.maturity)).toBe(6658288);
	});

	it("validates the deposit band", () => {
		expect(validatePpfDeposit(400)).not.toBeNull();
		expect(validatePpfDeposit(150001)).not.toBeNull();
		expect(validatePpfDeposit(150000)).toBeNull();
	});
});

describe("Step-up SIP", () => {
	it("equals the flat SIP formula when step-up is 0", () => {
		const r = calculateStepUpSip(10000, 0, 12, 10);
		const i = 0.01;
		const formula = 10000 * ((Math.pow(1 + i, 120) - 1) / i) * (1 + i);
		expect(r.finalValue).toBeCloseTo(formula, 4);
		expect(r.finalValue).toBeCloseTo(r.flatFinalValue, 6);
	});

	it("matches the hand calculation for ₹10,000 stepping up 10% a year at 12% for 10 years", () => {
		const r = calculateStepUpSip(10000, 10, 12, 10);
		expect(Math.round(r.totalInvested)).toBe(1912491);
		expect(Math.round(r.finalValue)).toBe(3374326);
		expect(Math.round(r.flatFinalValue)).toBe(2323391);
	});
});

describe("CAGR", () => {
	it("computes growth from 1 lakh to 2.5 lakh over 5 years", () => {
		const r = calculateCagr(100000, 250000, 5);
		expect(r.ok).toBe(true);
		if ("value" in r) expect(r.value * 100).toBeCloseTo(20.112, 2);
	});

	it("rejects a non-positive start and a negative end", () => {
		expect(calculateCagr(0, 100, 5).ok).toBe(false);
		expect(calculateCagr(100, -1, 5).ok).toBe(false);
		expect(calculateCagr(100, 200, 0).ok).toBe(false);
	});

	it("projects a future value", () => {
		const r = futureValueAtCagr(100000, 12, 10);
		expect("value" in r ? Math.round(r.value) : null).toBe(310585);
	});

	it("measures years between dates", () => {
		expect(yearsBetween("2020-01-01", "2025-01-01")).toBeCloseTo(5, 2);
	});
});
