import { describe, expect, test } from "bun:test";
import { readPairs, weightedMean } from "@/lib/calculators/weighted-average";

describe("weighted average", () => {
	test("weights need not add up to 100", () => {
		expect(weightedMean(readPairs("85 20\n90, 30\n92\t50").pairs)).toMatchObject({ mean: 90, products: 9000, weights: 100, plain: 89 });
		expect(weightedMean(readPairs("8.5 4\n7 3").pairs)?.mean).toBeCloseTo(55 / 7, 10);
	});
	test("says which line is wrong", () => {
		expect(readPairs("85 20\nninety 30").error).toContain("Line 2");
		expect(readPairs("85").error).toContain("one value and one weight");
		expect(readPairs("85 -1").error).toContain("negative");
		expect(readPairs("85 0").error).toContain("above 0");
		expect(readPairs(" ").error).toContain("at least one");
	});
});
