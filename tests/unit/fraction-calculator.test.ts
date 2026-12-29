import { describe, expect, test } from "bun:test";
import { calculators } from "../../src/lib/engines/calculators.js";
import { fractionResult, fractionReport } from "../../src/lib/calculators/fractions";
import { fractionText, mixedText, tryParseRational } from "../../src/lib/calculators/rational";

const answer = (a: string, op: "Add" | "Subtract" | "Multiply" | "Divide", b: string) => fractionText(fractionResult(a, op, b).value);

describe("fraction-calculator", () => {
	test("four operations, worked by hand", () => {
		expect(answer("3/4", "Add", "2/5")).toBe("23/20");
		expect(answer("5/6", "Subtract", "1/4")).toBe("7/12");
		expect(answer("2/3", "Multiply", "9/10")).toBe("3/5");
		expect(answer("3/8", "Divide", "9/4")).toBe("1/6");
	});
	test("reads mixed numbers, decimals, single-character fractions and signs", () => {
		expect(answer("2 1/3", "Add", "1 3/4")).toBe("49/12");
		expect(answer("1½", "Multiply", "2/3")).toBe("1");
		expect(answer("0.125", "Add", "1/8")).toBe("1/4");
		expect(answer("-1 1/4", "Subtract", "-2/3")).toBe("−7/12");
		expect(answer("1/-2", "Add", "1/2")).toBe("0");
	});
	test("mixed form", () => {
		expect(mixedText({ n: 49n, d: 12n })).toBe("4 1/12");
		expect(mixedText({ n: -7n, d: 2n })).toBe("−3 1/2");
		expect(mixedText({ n: 3n, d: 4n })).toBeNull();
	});
	test("stays exact beyond 2^53", () => {
		expect(answer("9007199254740993/2", "Add", "1/2")).toBe("4503599627370497");
	});
	test("clear errors", () => {
		expect(() => fractionResult("1/2", "Divide", "0")).toThrow("Division by zero");
		expect(() => fractionResult("1/0", "Add", "1")).toThrow("cannot be 0");
		expect(() => fractionResult("", "Add", "1")).toThrow("Enter the first fraction");
		expect(tryParseRational("1,23")).toBeNull();
	});
	test("the page runs this code", async () => {
		expect(await calculators["fraction-calculator"].run({ first: "3/4", operator: "Add", second: "2/5" })).toBe(fractionReport("3/4", "Add", "2/5"));
	});
});
