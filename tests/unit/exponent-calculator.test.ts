import { describe, expect, test } from "bun:test";
import { calculators } from "../../src/lib/engines/calculators.js";
import { power, powerReport } from "../../src/lib/calculators/powers";
import { tryParseRational } from "../../src/lib/calculators/rational";

const pow = (a: string, b: string) => power(tryParseRational(a)!, tryParseRational(b)!).text;
const lines = (a: string, b: string) => powerReport(a, b).map((r) => r.text).join("\n");

describe("exponent-calculator", () => {
	test("whole powers keep every digit", () => {
		expect(lines("2", "64")).toContain("2^64 = 18446744073709551616\n");
		expect(lines("2", "100")).toContain("2^100 = 1267650600228229401496703205376\n");
	});
	test("zero exponent works, and 0^0 is explained", () => {
		expect(lines("2", "0")).toBe("2^0 = 1");
		expect(lines("0", "0")).toContain("by the convention");
	});
	test("negative and fractional exponents", () => {
		expect(pow("8", "-3")).toBe("0.001953125");
		expect(pow("27", "2/3")).toBe("9");
		expect(pow("16", "-0.25")).toBe("0.5");
		expect(pow("2", "0.5")).toBe("1.41421356237");
	});
	test("negative bases", () => {
		expect(pow("-8", "1/3")).toBe("−2");
		expect(pow("-8", "2/3")).toBe("4");
		expect(pow("-2", "0.5")).toBeNull();
		expect(lines("-4", "2")).toContain("Square root of −4: no real value");
	});
	test("roots", () => {
		expect(lines("64", "3")).toContain("Cube root of 64 = 4");
		expect(lines("16", "2")).toContain("−4 is a root as well");
	});
	test("decimal bases are exact", () => {
		expect(pow("1.05", "10")).toBe("1.62889462677744140625");
	});
	test("results too long to print switch to a power of ten", () => {
		// log10(2) × 100000 = 30102.99957, and 10^0.99957 = 9.99002...
		expect(pow("2", "100000")).toStartWith("9.99002");
		expect(pow("2", "100000")).toEndWith("× 10^30102");
	});
	test("0 to a negative power is refused", () => {
		expect(lines("0", "-1")).toContain("dividing by 0");
	});
	test("the page runs this code", async () => {
		expect(await calculators["exponent-calculator"].run({ base: "8", exponent: "3" })).toEqual(powerReport("8", "3"));
	});
});
