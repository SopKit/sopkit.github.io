import { describe, expect, it } from "bun:test";
import { calculateGratuity, yearsCounted } from "@/lib/calculators/gratuity";

const input = { situation: "regular" as const, basicPay: 60_000, totalPay: 0, years: 8, months: 7 };

describe("gratuity for covered employees", () => {
	it("matches the published example: ₹60,000 for 8 years 7 months is ₹3,11,538", () => {
		const r = calculateGratuity(input);
		expect(r.yearsCounted).toBe(9);
		expect(Math.round(r.amount)).toBe(311_538);
	});

	it("matches the published example: ₹52,000 for 20 years is ₹6,00,000", () => {
		expect(calculateGratuity({ ...input, basicPay: 52_000, years: 20, months: 0 }).amount).toBeCloseTo(600_000, 6);
	});

	it("counts a part year only when it is longer than six months", () => {
		expect(yearsCounted("regular", 10, 6)).toBe(10);
		expect(yearsCounted("regular", 10, 7)).toBe(11);
	});

	it("needs five full years, and says how much is missing", () => {
		const r = calculateGratuity({ ...input, years: 4, months: 11 });
		expect(r.eligible).toBe(false);
		expect(r.monthsShort).toBe(1);
		expect(r.amount).toBe(0);
	});

	it("stops at ₹20 lakh", () => {
		const r = calculateGratuity({ ...input, basicPay: 200_000, years: 30, months: 0 });
		expect(Math.round(r.beforeCeiling)).toBe(3_461_538);
		expect(r.amount).toBe(2_000_000);
		expect(r.capped).toBe(true);
	});

	it("uses half of total pay when basic pay is lower", () => {
		// Basic 26,000 of 1,04,000: wage becomes 52,000.
		const r = calculateGratuity({ ...input, basicPay: 26_000, totalPay: 104_000, years: 20, months: 0 });
		expect(r.wageUsed).toBe(52_000);
		expect(r.amount).toBeCloseTo(600_000, 6);
		expect(calculateGratuity({ ...input, basicPay: 60_000, totalPay: 100_000 }).raisedToHalf).toBe(false);
	});
});

describe("other situations", () => {
	it("matches the published fixed-term example: ₹45,000 for 2 years is ₹51,923", () => {
		expect(Math.round(calculateGratuity({ ...input, situation: "fixed-term", basicPay: 45_000, years: 2, months: 0 }).amount)).toBe(51_923);
	});

	it("pays fixed-term contracts in proportion, from one year on", () => {
		expect(calculateGratuity({ ...input, situation: "fixed-term", basicPay: 26_000, years: 1, months: 6 }).amount).toBeCloseTo(22_500, 6);
		expect(calculateGratuity({ ...input, situation: "fixed-term", years: 0, months: 11 }).eligible).toBe(false);
	});

	it("has no minimum service for death or disablement", () => {
		expect(calculateGratuity({ ...input, situation: "death", basicPay: 26_000, years: 0, months: 6 }).amount).toBeCloseTo(7500, 6);
		expect(calculateGratuity({ ...input, situation: "disablement", basicPay: 26_000, years: 2, months: 0 }).amount).toBeCloseTo(30_000, 6);
	});

	it("uses half a month's pay and completed years outside the law, without a ceiling", () => {
		const r = calculateGratuity({ ...input, situation: "not-covered", basicPay: 50_000, years: 10, months: 11 });
		expect(r.amount).toBe(250_000);
		expect(calculateGratuity({ ...input, situation: "not-covered", basicPay: 500_000, years: 20, months: 0 }).amount).toBe(5_000_000);
	});
});
