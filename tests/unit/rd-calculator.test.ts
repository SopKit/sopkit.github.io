import { describe, expect, it } from "bun:test";
import { calculateRd, rdDepositForTarget, rdValue } from "@/lib/calculators/recurring-deposit";

describe("recurring deposit", () => {
	it("matches the published post office value: ₹1,000 a month for 5 years at 6.7% is ₹71,366", () => {
		expect(Math.round(rdValue(1000, 6.7, 60))).toBe(71_366);
		expect(Math.round(rdValue(100, 6.7, 60))).toBe(7137);
	});

	it("equals the sum of the instalments, each compounded quarterly from its own month", () => {
		let sum = 0;
		for (let held = 1; held <= 26; held++) sum += 2500 * (1 + 0.071 / 4) ** (held / 3);
		expect(rdValue(2500, 7.1, 26)).toBeCloseTo(sum, 6);
	});

	it("returns the deposits alone at 0%", () => {
		expect(calculateRd(500, 0, 18)).toMatchObject({ deposited: 9000, interest: 0, maturity: 9000 });
	});

	it("lists full years and then the end of the tenure", () => {
		expect(calculateRd(500, 7, 30).years.map((y) => y.months)).toEqual([12, 24, 30]);
		expect(calculateRd(500, 7, 24).years.map((y) => y.months)).toEqual([12, 24]);
	});

	it("finds the deposit for a target", () => {
		expect(rdDepositForTarget(71_365.83, 6.7, 60)).toBeCloseTo(1000, 3);
	});
});
