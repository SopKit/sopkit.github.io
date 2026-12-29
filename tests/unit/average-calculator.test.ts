import { describe, expect, test } from "bun:test";
import { parseNumberList, show, sum } from "../../src/lib/calculators/descriptive-stats";

describe("average-calculator", () => {
	test("sum keeps small terms next to large ones", () => {
		expect(sum([1e16, 1, -1e16])).toBe(1);
		expect(show(sum([0.1, 0.2, 0.3]) / 3)).toBe("0.2");
	});
	test("a trailing comma is not a zero, and text is reported", () => {
		expect(parseNumberList("1, 2, 3, ")).toEqual([1, 2, 3]);
		expect(() => parseNumberList("85, ninety, 78%")).toThrow("“ninety”, “78%” could not be read");
	});
	test("display", () => {
		expect(show(-2.5)).toBe("−2.5");
		expect(show(1 / 3)).toBe("0.3333333333");
		expect(show(0)).toBe("0");
	});
});
