import { describe, expect, test } from "bun:test";
import { calculatePpf } from "../../src/lib/calculators/ppf";

// Reference: month-by-month balances, interest on the lowest balance after the 5th, credited in March.
describe("PPF deposit timing", () => {
	test("₹1,50,000 a year at 7.1%", () => {
		for (const [timing, fifteen, twenty, idle] of [
			["april", 4068209, 6658288, 5732587],
			["monthly", 3944599, 6455980, 5558406],
			["march", 3798515, 6216889, 5352555],
		] as const) {
			expect(Math.round(calculatePpf(150000, 7.1, 0, true, timing).maturity)).toBe(fifteen);
			expect(Math.round(calculatePpf(150000, 7.1, 1, true, timing).maturity)).toBe(twenty);
			expect(Math.round(calculatePpf(150000, 7.1, 1, false, timing).maturity)).toBe(idle);
		}
	});
	test("a smaller deposit", () => {
		expect(Math.round(calculatePpf(12000, 7.1).maturity)).toBe(325457);
		expect(Math.round(calculatePpf(12000, 7.1, 0, true, "monthly").maturity)).toBe(315568);
	});
});
