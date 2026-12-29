import { describe, expect, test } from "bun:test";
import { firstNumber, sortLines, visibleLength, type SortOptions } from "@/lib/text/line-tools";

const base: SortOptions = { method: "alphabetical", descending: false, caseSensitive: false, removeBlank: true, removeDuplicates: false };
const chapters = "chapter 10\nChapter 2\nappendix\nchapter 1\nChapter 20\nchapter 3\n";

// Expected orders come from GNU coreutils: sort -sf, LC_ALL=C sort, sort -Vsf.
describe("line sorter", () => {
	test("alphabetical, case ignored, matches sort -f", () => {
		expect(sortLines(chapters, base)).toEqual(["appendix", "chapter 1", "chapter 10", "Chapter 2", "Chapter 20", "chapter 3"]);
	});
	test("case sensitive matches LC_ALL=C sort: capitals first", () => {
		expect(sortLines(chapters, { ...base, caseSensitive: true })).toEqual(["Chapter 2", "Chapter 20", "appendix", "chapter 1", "chapter 10", "chapter 3"]);
	});
	test("natural order matches sort -Vf", () => {
		expect(sortLines(chapters, { ...base, method: "natural" })).toEqual(["appendix", "chapter 1", "Chapter 2", "chapter 3", "chapter 10", "Chapter 20"]);
	});
	test("a trailing line break does not put a blank line on top", () => {
		expect(sortLines("b\r\na\r\n", { ...base, removeBlank: false })).toEqual(["a", "b"]);
	});
	test("kept blank lines go to the end in both directions", () => {
		expect(sortLines("b\n\na", { ...base, removeBlank: false })).toEqual(["a", "b", ""]);
		expect(sortLines("b\n\na", { ...base, removeBlank: false, descending: true })).toEqual(["b", "a", ""]);
	});
	test("numerical reads the first number anywhere in the line, text lines last", () => {
		const list = "$1,200.50 rent\n-5 frost\nfree\nitem-7\n3rd\n1,00,000 lakh";
		expect(sortLines(list, { ...base, method: "numerical" })).toEqual(["-5 frost", "3rd", "item-7", "$1,200.50 rent", "1,00,000 lakh", "free"]);
		expect(sortLines(list, { ...base, method: "numerical", descending: true })).toEqual(["1,00,000 lakh", "$1,200.50 rent", "item-7", "3rd", "-5 frost", "free"]);
	});
	test("length counts what a reader sees", () => {
		expect(visibleLength("👨‍👩‍👧‍👦")).toBe(1);
		expect(visibleLength("cafe\u0301")).toBe(4);
		expect(sortLines("abcd\n👨‍👩‍👧‍👦\nab", { ...base, method: "length" })).toEqual(["👨‍👩‍👧‍👦", "ab", "abcd"]);
	});
	test("Hindi follows the order of the alphabet, vowels first", () => {
		expect(sortLines("केला\nआम\nखजूर\nअनार", base)).toEqual(["अनार", "आम", "केला", "खजूर"]);
	});
	test("random keeps every line exactly once", () => {
		const list = Array.from({ length: 50 }, (_, i) => `n${i}`);
		expect(sortLines(list.join("\n"), { ...base, method: "random" }).sort()).toEqual([...list].sort());
	});
	test("numbers", () => {
		expect(firstNumber("item-7")).toBe(7);
		expect(firstNumber("−3.5 °C")).toBe(-3.5);
		expect(firstNumber("none")).toBeNull();
	});
});
