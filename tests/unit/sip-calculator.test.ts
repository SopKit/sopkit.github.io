import { describe, expect, test } from "bun:test";
import { projectSip } from "../../src/lib/calculators/sip";

// Reference values come from adding one instalment at a time in decimal arithmetic.
describe("SIP", () => {
	test("start-of-month, end-of-month and CAGR readings", () => {
		for (const [monthly, rate, months, start, end, cagr] of [
			[5000, 12, 120, 1161695, 1150193, 1120179],
			[5000, 12, 240, 4995740, 4946277, 4599287],
			[5000, 10, 120, 1032760, 1024225, 1007288],
			[10000, 12, 30, 351327, 347849, 348453],
		]) {
			expect(Math.round(projectSip(monthly, rate, months, "start").value)).toBe(start);
			expect(Math.round(projectSip(monthly, rate, months, "end").value)).toBe(end);
			expect(Math.round(projectSip(monthly, rate, months, "start").cagrValue)).toBe(cagr);
		}
	});
	test("0% returns the money paid in", () => {
		const r = projectSip(5000, 0, 120, "start");
		expect(r.value).toBe(600000);
		expect(r.cagrValue).toBe(600000);
		expect(r.gain).toBe(0);
	});
	test("the table ends inside a year when the period does", () => {
		expect(projectSip(1000, 12, 30, "start").rows.map((r) => r.months)).toEqual([12, 24, 30]);
		expect(projectSip(1000, 12, 6, "start").rows.map((r) => r.months)).toEqual([6]);
	});
});
