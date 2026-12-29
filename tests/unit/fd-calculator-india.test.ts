import { describe, expect, test } from "bun:test";
import { calculateFd, type FdInput } from "../../src/lib/calculators/fixed-deposit";

const fd = (part: Partial<FdInput>) => calculateFd({ principal: 100000, rate: 7, years: 0, months: 0, days: 0, payout: "maturity", ...part });

describe("fixed deposit", () => {
	test("matches the examples banks publish", () => {
		expect(Math.round(fd({ principal: 200000, rate: 10, years: 3 }).maturity)).toBe(268978); // Kotak Mahindra Bank
		expect(Math.round(fd({ rate: 8, years: 1 }).maturity)).toBe(108243); // IndusInd Bank
		expect(Math.round(fd({ rate: 8, years: 3 }).maturity)).toBe(126824); // IndusInd Bank
	});
	test("days after the last quarter earn simple interest on the grown amount", () => {
		const r = fd({ days: 444 });
		expect(r.quarters).toBe(4);
		expect(r.brokenDays).toBeCloseTo(79, 6);
		const afterYear = 100000 * 1.0175 ** 4;
		expect(r.maturity).toBeCloseTo(afterYear * (1 + (0.07 * 79) / 365), 4);
	});
	test("short deposits earn simple interest", () => {
		const r = fd({ days: 90 });
		expect(r.simpleInterest).toBe(true);
		expect(r.interest).toBeCloseTo(1726.03, 2);
	});
	test("regular payouts", () => {
		expect(fd({ years: 2, payout: "quarterly" }).payoutAmount).toBeCloseTo(1750, 6);
		const monthly = fd({ years: 1, payout: "monthly" });
		const m = 0.07 / 12;
		// Three discounted payouts grow to exactly one quarterly payout.
		expect(monthly.payoutAmount * ((1 + m) ** 2 + (1 + m) + 1)).toBeCloseTo(1750, 6);
		expect(monthly.payoutAmount).toBeCloseTo(579.94, 1);
		expect(monthly.interest).toBeCloseTo(monthly.payoutAmount * 12, 6);
	});
	test("the year table adds up to the total", () => {
		const r = fd({ years: 5 });
		expect(r.rows.length).toBe(5);
		expect(r.rows.reduce((sum, row) => sum + row.interest, 0)).toBeCloseTo(r.interest, 6);
		expect(Math.round(r.maturity)).toBe(141478);
	});
});
