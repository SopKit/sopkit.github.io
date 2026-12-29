import { describe, expect, test } from "bun:test";
import { fromRoman, romanDate, romanParts, toRoman } from "../../src/lib/calculators/roman-numerals";

describe("roman-numerals-converter", () => {
	test("known numerals", () => {
		const known: [number, string][] = [[4, "IV"], [9, "IX"], [40, "XL"], [90, "XC"], [400, "CD"], [900, "CM"], [1776, "MDCCLXXVI"], [1994, "MCMXCIV"], [2026, "MMXXVI"], [3999, "MMMCMXCIX"]];
		for (const [n, r] of known) {
			expect(toRoman(n)).toBe(r);
			expect(fromRoman(r)).toEqual({ value: n, standard: r, isStandard: true });
		}
	});
	test("round trip for 1 to 3,999 and a spread of barred numbers", () => {
		for (let n = 1; n < 4000; n++) expect(fromRoman(toRoman(n)).value).toBe(n);
		for (let n = 4000; n <= 3_999_999; n += 7919) expect(fromRoman(toRoman(n))).toMatchObject({ value: n, isStandard: true });
	});
	test("bars above 3,999", () => {
		expect(toRoman(5000)).toBe("V\u0305");
		expect(toRoman(4001)).toBe("I\u0305V\u0305I");
	});
	test("non-standard spellings are read and flagged", () => {
		expect(fromRoman("IIII")).toEqual({ value: 4, standard: "IV", isStandard: false });
		expect(fromRoman("MDCCCCX")).toEqual({ value: 1910, standard: "MCMX", isStandard: false });
		expect(fromRoman("Ⅻ").value).toBe(12);
	});
	test("limits and bad letters", () => {
		expect(() => toRoman(0)).toThrow("from 1 to");
		expect(() => toRoman(4_000_000)).toThrow("from 1 to");
		expect(() => fromRoman("ABC")).toThrow("A is not a Roman numeral");
	});
	test("parts and dates", () => {
		expect(romanParts(1994).map((p) => p.numeral)).toEqual(["M", "CM", "XC", "IV"]);
		expect(romanDate("2026-07-04", "Month, day, year", ".")).toBe("VII.IV.MMXXVI");
		expect(() => romanDate("", "Month, day, year", ".")).toThrow("Pick a full date");
	});
});
