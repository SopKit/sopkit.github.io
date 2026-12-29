import { describe, expect, test } from "bun:test";
import { calculateHraExemption } from "../../src/lib/calculators/hra-exemption";

describe("HRA exemption, published example", () => {
	// Taxmann problem 314-P4 (Delhi, 2026-27): salary 13,44,000, HRA 5,71,200, rent 6,38,400.
	test("rent minus 10% of salary is the lowest limit", () => {
		const r = calculateHraExemption({ basic: 1344000, da: 0, commission: 0, hraReceived: 571200, rentPaid: 638400, city: "Delhi", fy: "2026-27" });
		expect(r.limits.salaryPercent).toBe(672000);
		expect(r.exempt).toBeCloseTo(504000, 6);
		expect(r.taxable).toBeCloseTo(67200, 6);
		expect(r.binding).toBe("rentMinusTenPercent");
	});
	test("DA and turnover commission count as salary", () => {
		const r = calculateHraExemption({ basic: 480000, da: 60000, commission: 60000, hraReceived: 240000, rentPaid: 300000, city: "Other", fy: "2026-27" });
		expect(r.salary).toBe(600000);
		expect(r.exempt).toBeCloseTo(240000, 6);
	});
});
