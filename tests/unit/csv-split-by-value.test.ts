import { describe, expect, test } from "bun:test";
import { splitByValue } from "../../src/lib/csv/operations";

const loose = { ignoreCase: true, ignoreSpaces: true };
const names = (values: string[], matching = loose) => splitByValue(values.map((v) => [v]), 0, matching).map((p) => [p.fileName, p.rows.length]);

describe("csv-split-by-value", () => {
	test("makes one part per value, in order of first appearance", () => {
		expect(names(["North", "South", "north ", "", "South"])).toEqual([["North.csv", 2], ["South.csv", 2], ["empty.csv", 1]]);
		expect(names(["North", "north"], { ignoreCase: false, ignoreSpaces: false })).toEqual([["North.csv", 1], ["north-2.csv", 1]]);
	});

	test("makes names that Windows accepts and keeps other scripts", () => {
		// Reserved characters and device names: Microsoft, "Naming Files, Paths, and Namespaces".
		expect(names(["A/B: C?", "CON", "भारत", "São Paulo", "...", "end.", "../x"]).map(([name]) => name)).toEqual(["A-B- C-.csv", "value-CON.csv", "भारत.csv", "São Paulo.csv", "value-unnamed.csv", "end.csv", "-x.csv"]);
	});

	test("gives values that lead to the same name different files", () => {
		expect(names(["a/b", "a:b", "a-b-2", "a?b"]).map(([name]) => name)).toEqual(["a-b.csv", "a-b-2.csv", "a-b-2-2.csv", "a-b-3.csv"]);
	});

	test("loses no row of 100,000", () => {
		const parts = splitByValue(Array.from({ length: 100_000 }, (_, i) => [`k${i % 40}`]), 0, loose);
		expect(parts.length).toBe(40);
		expect(parts.reduce((sum, p) => sum + p.rows.length, 0)).toBe(100_000);
	});
});
