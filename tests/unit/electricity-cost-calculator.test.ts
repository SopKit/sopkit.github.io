import { describe, expect, it } from "bun:test";
import { runningCost, runningCostReport } from "@/lib/calculators/running-cost";

describe("electricity cost", () => {
	it("costs a 1,500 W heater for 2 hours a day", () => {
		const r = runningCost(1500, 1, 2, 7, 0.18);
		expect(r.kwhPerDay).toBe(3);
		expect(r.kwhPerYear).toBe(1095);
		expect(r.perDay).toBeCloseTo(0.54, 10);
		expect(r.perYear).toBeCloseTo(197.1, 10);
		expect(r.perMonth).toBeCloseTo(16.425, 10);
	});
	it("counts devices and days in the week", () => {
		expect(runningCost(100, 5, 8, 5, 0.2).kwhPerYear).toBeCloseTo(4 * 365 * (5 / 7), 8);
	});
	it("explains bad input", () => {
		expect(() => runningCostReport({ watts: 0, devices: 1, hours: 1, days: 7, price: 1 })).toThrow("power");
		expect(() => runningCostReport({ watts: 10, devices: 1, hours: 25, days: 7, price: 1 })).toThrow("24");
	});
});
