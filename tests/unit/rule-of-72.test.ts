import { describe, expect, it } from "bun:test";
import { exactRate, exactYears, multipleAtRule, ruleRate, ruleYears } from "@/lib/calculators/rule-of-72";

describe("rule of 72", () => {
	it("divides 72 by the rate or the years", () => {
		expect(ruleYears(8)).toBe(9);
		expect(ruleRate(9)).toBe(8);
	});

	it("gives exact times that really double the money", () => {
		// 1.08^9 = 1.99900, so the exact time at 8% is just over 9 years.
		expect(exactYears(8)).toBeCloseTo(9.0065, 4);
		expect(1.08 ** exactYears(8)).toBeCloseTo(2, 10);
		expect(exactYears(100)).toBeCloseTo(1, 10);
	});

	it("gives the exact rate for a time", () => {
		// The square root of 2 is 1.41421.
		expect(exactRate(2)).toBeCloseTo(41.4214, 4);
		expect(multipleAtRule(8)).toBeCloseTo(1.999, 4);
	});
});
