import { describe, expect, it } from "bun:test";
import { compoundInterest, fromYears, principalFor, rateFor, simpleInterest, toYears, yearsFor } from "@/lib/calculators/simple-interest";

describe("simple interest", () => {
	it("follows P × R × T ÷ 100", () => {
		expect(simpleInterest(10_000, 8, 3)).toBe(2400);
		expect(simpleInterest(5000, 6, toYears(9, "months"))).toBeCloseTo(225, 8);
		expect(simpleInterest(73_000, 10, toYears(45, "days"))).toBeCloseTo(900, 8);
	});

	it("solves for each of the other three", () => {
		expect(principalFor(2400, 8, 3)).toBe(10_000);
		expect(rateFor(2400, 10_000, 3)).toBe(8);
		expect(yearsFor(2400, 10_000, 8)).toBe(3);
		expect(fromYears(1.5, "months")).toBe(18);
	});

	it("compares with yearly compounding", () => {
		// 10,000 → 10,800 → 11,664 → 12,597.12
		expect(compoundInterest(10_000, 8, 3)).toBeCloseTo(2597.12, 6);
	});
});
