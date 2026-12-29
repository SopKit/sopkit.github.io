import { describe, expect, it } from "bun:test";
import { formatExact, formatPercent, monthsInWords, readAmount, readNumber } from "@/lib/calculators/finance-input";

describe("reading typed amounts", () => {
	it("accepts grouping, symbols and Indian or western words", () => {
		expect(readAmount("3,00,000").value).toBe(300_000);
		expect(readAmount("₹3 lakh").value).toBe(300_000);
		expect(readAmount("1.2 million").value).toBe(1_200_000);
	});

	it("explains what is wrong", () => {
		expect(readAmount("").error).toContain("Enter an amount");
		expect(readAmount("-5").error).not.toBeNull();
		expect(readAmount("0").error).toContain("above zero");
		expect(readAmount("0", { allowZero: true }).error).toBeNull();
		expect(readAmount("", { optional: true })).toEqual({ value: 0, error: null });
	});

	it("keeps numbers inside their range", () => {
		expect(readNumber("6.5", { min: 0, max: 30 }).value).toBe(6.5);
		expect(readNumber("31", { min: 0, max: 30, unit: "percent" }).error).toBe("Enter a number from 0 to 30 percent.");
		expect(readNumber("2.5", { min: 1, max: 50, whole: true }).error).toContain("whole number");
	});
});

describe("printing", () => {
	it("formats money, percentages and months", () => {
		expect(formatExact(1516.9633, "USD")).toBe("$1,516.96");
		expect(formatExact(1234567, "INR")).toBe("₹12,34,567.00");
		expect(formatExact(-0.001, "USD")).toBe("$0.00");
		expect(formatPercent(8.64)).toBe("8.64%");
		expect(formatPercent(20.000001)).toBe("20%");
		expect(monthsInWords(27)).toBe("2 years 3 months");
		expect(monthsInWords(12)).toBe("1 year");
		expect(monthsInWords(0)).toBe("0 months");
	});
});
