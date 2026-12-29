import { describe, expect, test } from "bun:test";
import { calculators } from "../../src/lib/engines/calculators.js";
import { quadraticReport, solveQuadratic, splitSquare } from "../../src/lib/calculators/quadratic";
import { rational, tryParseRational } from "../../src/lib/calculators/rational";

const solve = (a: string, b: string, c: string) => {
	const s = solveQuadratic(tryParseRational(a)!, tryParseRational(b)!, tryParseRational(c)!);
	return { ...s, values: s.values.map((v) => v.text) };
};

describe("quadratic-solver", () => {
	test("rational roots with factored form", () => {
		expect(solve("1", "-5", "6")).toMatchObject({ kind: "two", values: ["2", "3"], factored: "(x − 2)(x − 3)" });
		expect(solve("6", "1", "-2")).toMatchObject({ values: ["−0.666666666667", "0.5"], factored: "(3x + 2)(2x − 1)" });
	});
	test("golden ratio and its partner", () => {
		// (1 ± √5)/2 = 1.6180339887..., −0.6180339887...
		expect(solve("1", "-1", "-1")).toMatchObject({ exact: "x = (1 ± √5)/2", values: ["−0.61803398875", "1.61803398875"] });
	});
	test("complex roots", () => {
		expect(solve("1", "2", "5")).toMatchObject({ kind: "complex", exact: "x = −1 ± 2i" });
		expect(solve("1", "1", "1").exact).toBe("x = (−1 ± i√3)/2");
		expect(solve("1", "0", "4").exact).toBe("x = ±2i");
	});
	test("decimal coefficients still give one repeated root", () => {
		// 0.2² − 4 × 0.01 is 6.9e-18 in floating point, exactly 0 on paper.
		expect(solve("1", "0.2", "0.01")).toMatchObject({ kind: "one", values: ["−0.1", "−0.1"] });
		expect(solve("1", "0", "0").values[0]).toBe("0");
	});
	test("keeps the small root when b is huge", () => {
		// The roots multiply to 1, so the small one is 1.00000000000000010000...e-8.
		expect(solve("1", "1e8", "1").values).toEqual(["−100000000", "−1 × 10^−8"]);
		expect(quadraticReport("1e200", "1e200", "1")).toContain("x₁ ≈ −1, x₂ ≈ −1 × 10^−200");
	});
	test("vertex", () => {
		expect(solve("1", "-5", "6").vertex).toEqual([rational(5n, 2n), rational(-1n, 4n)]);
	});
	test("square factors", () => {
		expect(splitSquare(72n)).toEqual([6n, 2n]);
		expect(splitSquare(10n ** 40n)).toEqual([10n ** 20n, 1n]);
	});
	test("a = 0 is solved as a linear equation or explained", () => {
		expect(quadraticReport("0", "2", "4")).toContain("= −2");
		expect(() => quadraticReport("0", "0", "4")).toThrow("nothing to solve");
		expect(() => quadraticReport("", "1", "1")).toThrow("Enter coefficient a");
	});
	test("the page runs this code", async () => {
		expect(await calculators["quadratic-solver"].run({ a: "1", b: "-5", c: "6" })).toBe(quadraticReport("1", "-5", "6"));
	});
});
