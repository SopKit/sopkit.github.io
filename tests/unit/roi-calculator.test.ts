import { describe, expect, test } from "bun:test";
import { returnOnInvestment } from "../../src/lib/calculators/roi";

describe("ROI", () => {
	test("gain, percentage and yearly rate", () => {
		const r = returnOnInvestment(10000, 14000, 1000, 3);
		expect(r.gain).toBe(5000);
		expect(r.roi).toBe(50);
		// 1.1447142^3 = 1.5
		expect(r.annualized).toBeCloseTo(14.47142, 4);
	});
	test("losses, a total loss and no period", () => {
		expect(returnOnInvestment(1000, 800, 0, 2).roi).toBeCloseTo(-20, 9);
		// 0.8944272² = 0.8
		expect(returnOnInvestment(1000, 800, 0, 2).annualized).toBeCloseTo(-10.55728, 4);
		expect(returnOnInvestment(1000, 0, 0, 3)).toMatchObject({ roi: -100, annualized: -100 });
		expect(returnOnInvestment(1000, 1500, 0, 0).annualized).toBeNull();
	});
});
