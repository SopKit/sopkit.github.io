import { describe, expect, test } from "bun:test";
import { calculators } from "../../src/lib/engines/calculators.js";
import { factorial, factorialReport, trailingZeros } from "../../src/lib/calculators/factorial";

describe("factorial-calculator", () => {
	test("published values", () => {
		expect(factorial(0)).toBe(1n);
		expect(factorial(20)).toBe(2432902008176640000n);
		expect(factorial(30)).toBe(265252859812191058636308480000000n);
	});
	test("lengths of large factorials", () => {
		expect(String(factorial(1000))).toHaveLength(2568);
		expect(String(factorial(10000))).toHaveLength(35660);
	});
	test("zeros at the end agree with the digits", () => {
		for (const n of [0, 4, 5, 25, 100, 1000]) expect(/0*$/.exec(String(factorial(n)))![0].length).toBe(trailingZeros(n));
		expect(trailingZeros(1000)).toBe(249);
	});
	test("errors", () => {
		expect(() => factorialReport("-1")).toThrow("Negative numbers");
		expect(() => factorialReport("2.5")).toThrow("whole numbers");
		expect(() => factorialReport("10001")).toThrow("up to 10,000");
		expect(() => factorialReport("")).toThrow("Enter a whole number");
	});
	test("the page runs this code", async () => {
		expect(await calculators["factorial-calculator"].run({ n: "5" })).toEqual(factorialReport("5"));
	});
});
