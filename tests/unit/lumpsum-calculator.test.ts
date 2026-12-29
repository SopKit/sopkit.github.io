import { describe, expect, it } from "bun:test";
import {
	calculateLumpsum,
	compareWithFirstYear,
	describeMonths,
	doublingYears,
	effectiveMonthlyRate,
	formatMoney,
	futureValue,
	lumpsumCsv,
	moneyAxisLabel,
	moneyInWords,
	nearbyRates,
	parseAmount,
	parsePlainNumber,
	presentValueForTarget,
	realReturnPercent,
	sipFactor,
	toTodaysMoney,
} from "@/lib/calculators/lumpsum";

describe("lump sum growth", () => {
	it("matches the published ₹15 lakh, 12%, 5 year example (₹26,43,513)", () => {
		expect(Math.round(futureValue(1_500_000, 12, 60))).toBe(2_643_513);
	});

	it("matches year by year multiplication by hand", () => {
		// 1,00,000 → 1,10,000 → 1,21,000 → 1,33,100
		expect(futureValue(100_000, 10, 36)).toBeCloseTo(133_100, 6);
	});

	it("handles part years: 21% a year is exactly 10% in six months", () => {
		expect(futureValue(1000, 21, 6)).toBeCloseTo(1100, 8);
		expect(futureValue(1000, 21, 30)).toBeCloseTo(1000 * 1.21 * 1.21 * 1.1, 8);
	});

	it("stays flat at 0% and shrinks at a negative rate", () => {
		expect(futureValue(5000, 0, 120)).toBe(5000);
		expect(futureValue(1000, -10, 24)).toBeCloseTo(810, 8);
	});

	it("finds the amount needed now, by hand and as an exact inverse", () => {
		expect(presentValueForTarget(133_100, 10, 36)).toBeCloseTo(100_000, 6);
		for (const [target, rate, months] of [[1e7, 12, 120], [250_000, 7.5, 31], [900, 0, 12]]) {
			expect(futureValue(presentValueForTarget(target, rate, months), rate, months)).toBeCloseTo(target, 4);
		}
	});
});

describe("inflation and doubling", () => {
	it("discounts to today's money", () => {
		// 1.05 squared is 1.1025
		expect(toTodaysMoney(110_250, 5, 24)).toBeCloseTo(100_000, 6);
	});

	it("uses the exact real return, not the simple difference", () => {
		// 1.12 / 1.06 = 1.0566037...
		expect(realReturnPercent(12, 6)).toBeCloseTo(5.660377, 5);
		expect(realReturnPercent(6, 6)).toBeCloseTo(0, 10);
	});

	it("gives doubling times that really double the money", () => {
		expect(doublingYears(12)).toBeCloseTo(6.1163, 4);
		expect(doublingYears(100)).toBeCloseTo(1, 10);
		expect(doublingYears(0)).toBeNull();
		expect(doublingYears(-3)).toBeNull();
	});
});

describe("SIP comparison", () => {
	it("matches the standard annuity-due factor for 1% a month over 12 months (12.80933)", () => {
		const annual = (1.01 ** 12 - 1) * 100;
		expect(effectiveMonthlyRate(annual)).toBeCloseTo(0.01, 12);
		expect(sipFactor(annual, 12)).toBeCloseTo(12.809328, 5);
	});

	it("agrees with adding up every instalment separately", () => {
		const result = calculateLumpsum(1_000_000, 12, 126, 5);
		let sum = 0;
		for (let left = 126; left >= 1; left--) sum += (1_000_000 / 126) * 1.12 ** (left / 12);
		expect(result.sip.futureValue).toBeCloseTo(sum, 3);
		expect(result.sip.monthly * 126).toBeCloseTo(1_000_000, 6);
		expect(result.sip.difference).toBeCloseTo(result.futureValue - sum, 3);
		expect(result.sip.monthlyToMatch * sipFactor(12, 126)).toBeCloseTo(result.futureValue, 3);
	});

	it("shows no difference when nothing grows", () => {
		const result = calculateLumpsum(120_000, 0, 24, 0);
		expect(result.sip.futureValue).toBe(120_000);
		expect(result.sip.difference).toBe(0);
	});
});

describe("a bad first year", () => {
	it("equals the normal comparison when the first year is not different", () => {
		const usual = calculateLumpsum(500_000, 12, 120, 0);
		const same = compareWithFirstYear(500_000, 12, 120, 12);
		expect(same.lumpsum).toBeCloseTo(usual.futureValue, 3);
		expect(same.sip).toBeCloseTo(usual.sip.futureValue, 3);
	});

	it("matches a hand calculation: 20% down, then 10% up", () => {
		expect(compareWithFirstYear(1000, 10, 24, -20).lumpsum).toBeCloseTo(1000 * 0.8 * 1.1, 8);
	});

	it("lets the SIP win over 3 years but not over 10", () => {
		const short = compareWithFirstYear(500_000, 12, 36, -20);
		expect(short.sip).toBeGreaterThan(short.lumpsum);
		const long = compareWithFirstYear(500_000, 12, 120, -20);
		expect(long.lumpsum).toBeGreaterThan(long.sip);
	});
});

describe("yearly rows", () => {
	it("ends on the part year and adds up", () => {
		const result = calculateLumpsum(100_000, 10, 30, 0);
		expect(result.rows.map((r) => r.months)).toEqual([12, 24, 30]);
		expect(result.rows[0].value).toBeCloseTo(110_000, 6);
		expect(result.rows[1].growthInPeriod).toBeCloseTo(11_000, 6);
		expect(result.rows.reduce((sum, r) => sum + r.growthInPeriod, 0)).toBeCloseTo(result.gain, 6);
		expect(result.rows[2].value).toBeCloseTo(result.futureValue, 8);
	});

	it("gives one row for a period under a year", () => {
		expect(calculateLumpsum(1000, 10, 7, 0).rows.map((r) => r.months)).toEqual([7]);
	});

	it("writes plain numbers to CSV", () => {
		const lines = lumpsumCsv(calculateLumpsum(100_000, 10, 24, 0), "INR").trim().split("\r\n");
		expect(lines).toHaveLength(3);
		expect(lines[1]).toBe("12,110000.00,10000.00,10000.00,110000.00");
	});
});

describe("money text", () => {
	it("groups digits for each currency", () => {
		expect(formatMoney(12_345_678, "INR")).toBe("₹1,23,45,678");
		expect(formatMoney(12_345_678, "USD")).toBe("$12,345,678");
		expect(formatMoney(12_345_678, "EUR")).toBe("€12,345,678");
		expect(formatMoney(12_345_678, "GBP")).toBe("£12,345,678");
		expect(formatMoney(-0.2, "INR")).toBe("₹0");
	});

	it("names lakh and crore, or million and billion", () => {
		expect(moneyInWords(99_999, "INR")).toBe("₹99,999");
		expect(moneyInWords(5_000_000, "INR")).toBe("₹50 lakh");
		expect(moneyInWords(12_500_000, "INR")).toBe("₹1.25 crore");
		expect(moneyInWords(9_999_999, "INR")).toBe("₹1 crore");
		expect(moneyInWords(2.5e12, "INR")).toBe("₹2.5 lakh crore");
		expect(moneyInWords(-250_000, "INR")).toBe("-₹2.5 lakh");
		expect(moneyInWords(999_999, "USD")).toBe("$999,999");
		expect(moneyInWords(1_500_000, "USD")).toBe("$1.5 million");
	});

	it("shortens axis labels", () => {
		expect(moneyAxisLabel(0, "INR")).toBe("₹0");
		expect(moneyAxisLabel(2_500_000, "INR")).toBe("₹25L");
		expect(moneyAxisLabel(15_000_000, "INR")).toBe("₹1.5Cr");
		expect(moneyAxisLabel(200_000, "USD")).toBe("$200K");
	});

	it("reads amounts the way people type them", () => {
		expect(parseAmount("50,00,000")).toBe(5_000_000);
		expect(parseAmount(" ₹50 lakh ")).toBe(5_000_000);
		expect(parseAmount("1.2cr")).toBeCloseTo(12_000_000, 6);
		expect(parseAmount("$2 million")).toBe(2_000_000);
		expect(parseAmount("25k")).toBe(25_000);
		for (const bad of ["", "abc", "-500", "5 apples", "1.2.3", "1e6", "constructor", "5 constructor"]) {
			expect(parseAmount(bad), bad).toBeNaN();
		}
	});

	it("reads plain numbers and rejects mixed text", () => {
		expect(parsePlainNumber("7.5")).toBe(7.5);
		expect(parsePlainNumber("0")).toBe(0);
		for (const bad of ["", " ", "12%", "1e3", "abc", "1,5"]) expect(parsePlainNumber(bad), bad).toBeNaN();
	});

	it("describes periods and nearby rates", () => {
		expect(describeMonths(120)).toBe("10 years");
		expect(describeMonths(30)).toBe("2 years 6 months");
		expect(describeMonths(13)).toBe("1 year 1 month");
		expect(describeMonths(7)).toBe("7 months");
		// The component marks index 3 as the visitor's own rate.
		expect(nearbyRates(12)).toEqual([6, 8, 10, 12, 14, 16]);
	});
});
