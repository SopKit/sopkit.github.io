import { describe, expect, it } from "bun:test";
import { epfSplit, epfYearInterest, projectEpf } from "@/lib/calculators/epf";

const member = { employeePercent: 12, onFullWage: false, inPensionScheme: true, wageCeiling: 25_000 };

describe("EPF contribution split", () => {
	// EPFO FAQs on the revised wage ceiling, question 13.
	it.each([
		[10_000, 1200, 833, 367],
		[15_000, 1800, 1250, 550],
		[20_000, 2400, 1666, 734],
		[25_000, 3000, 2083, 917],
	])("matches the EPFO table for a wage of ₹%d", (wage, employee, eps, epf) => {
		expect(epfSplit({ ...member, wage })).toEqual({ employee, employerEps: eps, employerEpf: epf });
	});

	it("matches the EPFO table for ₹35,000 without pension membership", () => {
		expect(epfSplit({ ...member, wage: 35_000, inPensionScheme: false })).toEqual({ employee: 3000, employerEps: 0, employerEpf: 3000 });
	});

	it("keeps the pension share at the ceiling when PF is paid on full pay", () => {
		// 12% of 30,000 is 3,600 each; 2,083 goes to pension.
		expect(epfSplit({ ...member, wage: 30_000, onFullWage: true })).toEqual({ employee: 3600, employerEps: 2083, employerEpf: 1517 });
	});
});

describe("EPF interest", () => {
	it("starts interest the month after each credit", () => {
		// Added up month by month: 3,20,000 earns for 12 months at 2,200 a month = 26,400.
		// Credits of 2,350 earn for 11 + 10 + ... + 0 = 66 months: 2,350 × 66 × 0.6875% = 1,066.31.
		let interest = 0;
		let balance = 320_000;
		for (let month = 0; month < 12; month++) {
			interest += (balance * 8.25) / 1200;
			balance += 2350;
		}
		expect(epfYearInterest(320_000, 2350, 8.25)).toBe(Math.round(interest));
		expect(epfYearInterest(320_000, 2350, 8.25)).toBe(27_466);
	});
});

describe("EPF projection", () => {
	const input = { ...member, wage: 20_000, openingBalance: 100_000, age: 56, retirementAge: 60, yearlyRaisePercent: 0, annualPercent: 8.25 };

	it("adds up and stops pension contributions at 58", () => {
		const p = projectEpf(input);
		expect(p.years).toHaveLength(4);
		expect(p.years[1].employer).toBe(734 * 12);
		expect(p.years[2].employer).toBe(2400 * 12);
		expect(p.balance).toBe(100_000 + p.employeeTotal + p.employerTotal + p.interestTotal);
	});

	it("raises the wage once a year", () => {
		const p = projectEpf({ ...input, yearlyRaisePercent: 10 });
		expect(p.years.map((y) => Math.round(y.wage))).toEqual([20_000, 22_000, 24_200, 26_620]);
	});
});
