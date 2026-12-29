import { describe, expect, test } from "bun:test";
import { PERCENT_RULES, toCgpa, toPercent, twoDecimals } from "@/lib/calculators/cgpa-percentage";

describe("CGPA and percentage", () => {
	test("each rule, both ways", () => {
		expect(PERCENT_RULES.map((r) => twoDecimals(toPercent(8.2, r.factor, r.constant)))).toEqual(["77.9", "82", "74.5"]);
		// NIT Delhi's own example.
		expect(twoDecimals(toPercent(7.5, 9.5, 0))).toBe("71.25");
		expect(twoDecimals(toPercent(8.85, 9.5, 0))).toBe("84.08");
		for (const r of PERCENT_RULES) expect(toCgpa(toPercent(6.4, r.factor, r.constant), r.factor, r.constant)).toBeCloseTo(6.4, 10);
	});
});
