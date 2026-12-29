import { describe, expect, test } from "bun:test";
import { projectSsy } from "../../src/lib/calculators/ssy";

// Reference: month-by-month balances, interest rounded to the rupee and credited once a year.
describe("Sukanya Samriddhi", () => {
	test("maturity at 8.2% by deposit timing", () => {
		for (const [deposit, april, monthly, march] of [
			[150000, 7182127, 6932655, 6637825],
			[60000, 2872846, 2773058, 2655126],
			[12000, 574568, 554613, 531024],
		]) {
			expect(projectSsy(deposit, 8.2).maturity).toBe(april);
			expect(projectSsy(deposit, 8.2, "monthly").maturity).toBe(monthly);
			expect(projectSsy(deposit, 8.2, "march").maturity).toBe(march);
		}
	});
	test("15 deposits, 21 years", () => {
		const r = projectSsy(150000, 8.2);
		expect(r.deposits).toBe(2250000);
		expect(r.rows).toHaveLength(21);
		expect(r.rows[14].deposit).toBe(150000);
		expect(r.rows[15].deposit).toBe(0);
		expect(r.rows[0].interest).toBe(12300);
	});
});
