import { describe, expect, test } from "bun:test";
import { calculators } from "../../src/lib/engines/calculators.js";
import { logReport } from "../../src/lib/calculators/powers";

const first = (v: string, b: string) => logReport(v, b).split("\n")[0];

describe("logarithm-calculator", () => {
	test("whole answers come out whole", () => {
		expect(first("64", "2")).toBe("log base 2 of 64 = 6");
		expect(first("1000", "10")).toBe("log base 10 of 1000 = 3");
		expect(first("0.001", "10")).toBe("log base 10 of 0.001 = −3");
		expect(first("8", "4")).toBe("log base 4 of 8 = 1.5");
		expect(first("243", "3")).toBe("log base 3 of 243 = 5");
	});
	test("table values", () => {
		// ln 2 = 0.693147180559945, log10 2 = 0.301029995663981, log2 10 = 3.32192809488736
		expect(first("2", "e")).toBe("log base e of 2 ≈ 0.69314718056");
		expect(first("2", "10")).toBe("log base 10 of 2 ≈ 0.301029995664");
		expect(first("10", "2")).toBe("log base 2 of 10 ≈ 3.32192809489");
	});
	test("base below 1 and values past the range of a double", () => {
		expect(first("8", "0.5")).toBe("log base 0.5 of 8 = −3");
		expect(first("1e400", "10")).toEndWith("= 400");
	});
	test("undefined cases are explained", () => {
		expect(() => logReport("0", "10")).toThrow("logarithm of 0 is undefined");
		expect(() => logReport("-1", "10")).toThrow("no real logarithm");
		expect(() => logReport("5", "1")).toThrow("cannot be 1");
		expect(() => logReport("5", "-2")).toThrow("greater than 0");
		expect(() => logReport("", "2")).toThrow("Enter a value");
	});
	test("the page runs this code", async () => {
		expect(await calculators["logarithm-calculator"].run({ value: "64", base: "2" })).toBe(logReport("64", "2"));
	});
});
