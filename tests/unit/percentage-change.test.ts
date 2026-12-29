import { describe, expect, test } from "bun:test";
import { calculators } from "../../src/lib/engines/calculators.js";
import { percentageChangeReport } from "../../src/lib/calculators/percentage-change";

const first = (a: string, b: string) => percentageChangeReport(a, b).split("\n")[0];

describe("percentage-change", () => {
	test("increase, decrease and none", () => {
		expect(first("100", "125")).toBe("Percentage change: +25% (increase)");
		expect(first("80", "60")).toBe("Percentage change: −25% (decrease)");
		expect(first("60", "80")).toBe("Percentage change: +33.3333% (increase)");
		expect(first("40", "0")).toBe("Percentage change: −100% (decrease)");
		expect(first("5", "5")).toBe("Percentage change: 0%");
	});
	test("a 25% rise needs a 20% fall to undo", () => {
		expect(percentageChangeReport("100", "125")).toContain("To get back from 125 to 100: −20%");
	});
	test("thousands commas and decimals without rounding dust", () => {
		expect(first("1,250", "1,000")).toBe("Percentage change: −20% (decrease)");
		expect(first("0.1", "0.3")).toBe("Percentage change: +200% (increase)");
	});
	test("negative and zero starting values", () => {
		expect(first("-50", "25")).toBe("Percentage change: +150% (increase)");
		expect(() => percentageChangeReport("0", "5")).toThrow("from 0 is undefined");
		expect(() => percentageChangeReport("", "5")).toThrow("Enter the starting value");
	});
	test("the page runs this code", async () => {
		expect(await calculators["percentage-change"].run({ a: "100", b: "125" })).toBe(percentageChangeReport("100", "125"));
	});
});
