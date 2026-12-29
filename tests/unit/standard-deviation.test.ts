import { describe, expect, test } from "bun:test";
import { data } from "../../src/lib/engines/data.js";
import { deviationReport, parseNumberList, spread } from "../../src/lib/calculators/descriptive-stats";

describe("standard-deviation", () => {
	test("textbook set with population value 2", () => {
		const s = spread([2, 4, 4, 4, 5, 5, 7, 9]);
		expect(Math.sqrt(s.populationVariance)).toBe(2);
		expect(s.sampleVariance).toBeCloseTo(32 / 7, 12);
	});
	test("NIST NumAcc1 and NumAcc3 reference sets", () => {
		// Certified: mean 10000002, s = 1; mean 1000000.2, s = 0.1.
		expect(spread([10000001, 10000003, 10000002])).toMatchObject({ mean: 10000002, sampleVariance: 1 });
		const values = [1000000.2, ...Array.from({ length: 1000 }, (_, i) => (i % 2 ? 1000000.3 : 1000000.1))];
		const s = spread(values);
		expect(s.mean).toBeCloseTo(1000000.2, 9);
		expect(Math.sqrt(s.sampleVariance!)).toBeCloseTo(0.1, 9);
	});
	test("one value has no sample deviation", () => {
		expect(spread([5]).sampleVariance).toBeNull();
		expect(deviationReport("5")[0].text).toContain("needs at least two numbers");
	});
	test("list parsing", () => {
		expect(parseNumberList("1, 2;3\n4\t-5 1e2,")).toEqual([1, 2, 3, 4, -5, 100]);
		expect(() => parseNumberList("1 a 2")).toThrow("“a” could not be read");
		expect(() => parseNumberList("")).toThrow("Enter some numbers");
	});
	test("the page runs this code", async () => {
		expect(await data["standard-deviation"].run({ values: "2 4 4 4 5 5 7 9" })).toEqual(deviationReport("2 4 4 4 5 5 7 9"));
	});
});
