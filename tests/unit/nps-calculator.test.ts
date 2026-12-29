import { describe, expect, test } from "bun:test";
import { projectNps } from "../../src/lib/calculators/nps";

const input = { monthly: 5000, balance: 0, months: 360, annualPercent: 10, annuityPercent: 40, annuityRatePercent: 6, sector: "private" as const };

describe("NPS", () => {
	test("corpus matches a month-by-month loop", () => {
		expect(Math.round(projectNps(input).corpus)).toBe(11396627);
		expect(Math.round(projectNps({ ...input, balance: 200000 }).corpus)).toBe(15364106);
		expect(Math.round(projectNps({ ...input, monthly: 2000, months: 120, annualPercent: 8 }).corpus)).toBe(368331);
		expect(projectNps({ ...input, annualPercent: 0 }).corpus).toBe(1800000);
	});
	test("40% annuity leaves a fully tax-free lump sum", () => {
		const r = projectNps(input);
		expect(Math.round(r.lumpSum)).toBe(6837976);
		expect(r.taxableLumpSum).toBe(0);
		expect(Math.round(r.annuity)).toBe(4558651);
		expect(Math.round(r.monthlyPension)).toBe(22793);
	});
	test("private accounts may go down to 20%, with the rest above 60% taxed", () => {
		const r = projectNps({ ...input, annuityPercent: 20 });
		expect(r.annuityPercent).toBe(20);
		expect(Math.round(r.taxFreeLumpSum)).toBe(6837976);
		expect(Math.round(r.taxableLumpSum)).toBe(2279325);
		expect(Math.round(r.monthlyPension)).toBe(11397);
		expect(projectNps({ ...input, annuityPercent: 5 }).annuityPercent).toBe(20);
		expect(projectNps({ ...input, annuityPercent: 20, sector: "government" }).annuityPercent).toBe(40);
	});
	test("small corpus limits of ₹8 lakh and ₹12 lakh", () => {
		const at = (balance: number) => projectNps({ ...input, monthly: 0, balance, months: 12, annualPercent: 0, annuityPercent: 0 });
		expect(at(800000)).toMatchObject({ size: "full", annuity: 0, lumpSum: 800000 });
		expect(at(800001)).toMatchObject({ size: "part", annuityPercent: 20 });
		expect(at(1200000).size).toBe("part");
		expect(at(1200001).size).toBe("standard");
	});
});
