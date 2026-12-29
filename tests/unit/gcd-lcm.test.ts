import { describe, expect, test } from "bun:test";
import { calculators } from "../../src/lib/engines/calculators.js";
import { gcdLcmReport, lcmBig } from "../../src/lib/calculators/integers";
import { gcdBig } from "../../src/lib/calculators/rational";

const top = (raw: string) => gcdLcmReport(raw).split("\n").slice(0, 2);

describe("gcd-lcm", () => {
	test("two numbers", () => {
		expect(top("84, 126")).toEqual(["GCD: 42", "LCM: 252"]);
		expect(top("1071 462")).toEqual(["GCD: 21", "LCM: 23562"]);
	});
	test("more than two numbers", () => {
		// The smallest number divisible by 1 to 10 is 2520, by 1 to 20 is 232792560.
		expect(top("1 2 3 4 5 6 7 8 9 10")[1]).toBe("LCM: 2520");
		expect(Array.from({ length: 20 }, (_, i) => BigInt(i + 1)).reduce(lcmBig, 1n)).toBe(232792560n);
		expect(top("12, 18, 30")).toEqual(["GCD: 6", "LCM: 180"]);
	});
	test("negatives and zero", () => {
		expect(top("-12, 18")).toEqual(["GCD: 6", "LCM: 36"]);
		expect(top("0, 5")).toEqual(["GCD: 5", "LCM: 0"]);
		expect(top("0, 0")).toEqual(["GCD: 0", "LCM: 0"]);
	});
	test("numbers beyond 2^53", () => {
		const [a, b] = [123456789012345678901234567890n, 987654321098765432109876543210n];
		expect(gcdBig(a, b)).toBe(9000000000900000000090n);
		expect(gcdBig(a, b) * lcmBig(a, b)).toBe(a * b);
	});
	test("errors", () => {
		expect(() => gcdLcmReport("1.5, 2")).toThrow("not a whole number");
		expect(() => gcdLcmReport("5")).toThrow("at least two");
		expect(() => gcdLcmReport("")).toThrow("at least two");
	});
	test("the page runs this code", async () => {
		expect(await calculators["gcd-lcm"].run({ numbers: "84, 126" })).toBe(gcdLcmReport("84, 126"));
	});
});
