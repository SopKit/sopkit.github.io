import { describe, expect, test } from "bun:test";
import { joinItems, splitItems } from "@/lib/text/list-separators";

const base = { separator: ", ", quote: "none", wrap: "none", skipBlank: true, removeDuplicates: false } as const;

describe("comma separator", () => {
	test("joins a pasted column without a trailing comma", () => {
		expect(joinItems("Mumbai\r\nDelhi\r\n\r\nPune\r\n", base)).toEqual({ text: "Mumbai, Delhi, Pune", items: 3, conflicts: 0 });
	});
	test("warns when an item holds the separator", () => {
		expect(joinItems("Panaji, Goa\nPune", base).conflicts).toBe(1);
		expect(joinItems("Panaji, Goa\nPune", { ...base, quote: "double" }).conflicts).toBe(0);
	});
	test("SQL: a quote inside a string is doubled", () => {
		expect(joinItems("O'Brien\nRao", { ...base, quote: "single", wrap: "round" }).text).toBe("('O''Brien', 'Rao')");
	});
	test("an array with double quotes is valid JSON", () => {
		const items = ['6" pipe', "a\\b", "हिन्दी"];
		expect(JSON.parse(joinItems(items.join("\n"), { ...base, quote: "double", wrap: "square" }).text)).toEqual(items);
	});
	test("splits, and respects quoted items and apostrophes", () => {
		expect(splitItems(`Mumbai, "Panaji, Goa", O'Brien, 'x, y', "6"" pipe", , end`, ",")).toEqual(["Mumbai", "Panaji, Goa", "O'Brien", "x, y", '6" pipe', "end"]);
	});
	test("join and split are opposites", () => {
		const items = ["a, b", 'say "hi"', "plain", "'tis"];
		expect(splitItems(joinItems(items.join("\n"), { ...base, quote: "double" }).text, ",")).toEqual(items);
	});
	test("empty input", () => {
		expect(joinItems("", { ...base, wrap: "round" })).toEqual({ text: "", items: 0, conflicts: 0 });
		expect(splitItems("", ",")).toEqual([]);
	});
});
