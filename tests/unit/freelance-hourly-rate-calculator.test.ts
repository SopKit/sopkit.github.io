import { describe, expect, test } from "bun:test";
import { freelanceRate } from "../../src/lib/calculators/freelance-rate";

describe("freelance rate", () => {
	const input = { takeHome: 60000, costs: 12000, taxPercent: 25, bufferPercent: 10, weeksOff: 6, billableHoursPerWeek: 25, billableDaysPerWeek: 5 };
	test("tax is taken from profit, not from money spent on costs", () => {
		const r = freelanceRate(input);
		// 60,000 / 0.75 = 80,000; + 12,000 = 92,000; + 10% = 1,01,200; ÷ (46 × 25 = 1,150 h) = 88
		expect(r.profitBeforeTax).toBe(80000);
		expect(r.revenue).toBeCloseTo(101200, 6);
		expect(r.hours).toBe(1150);
		expect(r.hourly).toBeCloseTo(88, 6);
		expect(r.daily).toBeCloseTo(440, 6);
		// Check backwards: without the margin, 92,000 − 12,000 costs − 25% tax leaves 60,000.
		expect((r.revenue - r.buffer - input.costs) * 0.75).toBeCloseTo(60000, 6);
	});
	test("no tax, costs or margin", () => {
		expect(freelanceRate({ ...input, costs: 0, taxPercent: 0, bufferPercent: 0, weeksOff: 2, billableHoursPerWeek: 30 }).hourly).toBeCloseTo(40, 6);
	});
});
