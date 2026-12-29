import { describe, expect, test } from "bun:test";
import { compareSalaries, laterYears, newRegimeTax, salaryAfterHike } from "../../src/lib/calculators/salary-hike";

describe("salary hike", () => {
	test("both directions", () => {
		expect(salaryAfterHike(1200000, 10).after).toBeCloseTo(1320000, 6);
		expect(compareSalaries(1200000, 1350000).percent).toBe(12.5);
		expect(compareSalaries(1000000, 900000).percent).toBe(-10);
	});
	test("tax on the raise", () => {
		// 13,20,000 − 75,000 = 12,45,000. Slab tax 66,750, but relief limits it to 45,000; with cess 46,800.
		expect(newRegimeTax(1200000)).toBe(0);
		expect(newRegimeTax(1320000)).toBeCloseTo(46800, 6);
		const r = salaryAfterHike(1200000, 10);
		expect(r.raiseAfterTax / 12).toBeCloseTo(6100, 6);
		// 15,60,000 − 75,000 = 14,85,000: 60,000 + 42,750 = 1,02,750, with cess 1,06,860.
		expect(salaryAfterHike(1200000, 30).extraTax).toBeCloseTo(106860, 6);
	});
	test("later raises compound", () => {
		expect(laterYears(1000000, 8, 5).map(Math.round)).toEqual([1080000, 1166400, 1259712, 1360489, 1469328]);
	});
});

test("a raise just past the tax-free limit can lower the take-home pay", () => {
	const r = compareSalaries(1_275_000, 1_300_000);
	expect(r.raise).toBe(25_000);
	expect(r.raiseAfterTax).toBe(-1_000);
});
