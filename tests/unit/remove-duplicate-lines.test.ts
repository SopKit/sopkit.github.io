import { describe, expect, test } from "bun:test";
import { dedupeLines, type DedupeOptions } from "@/lib/text/line-tools";

const base: DedupeOptions = { caseSensitive: true, trim: true, removeBlank: false, show: "unique" };
const list = "asha@example.com\r\nlin@example.com\r\nasha@example.com\r\nAsha@example.com\r\nravi@example.com \r\nlin@example.com\r\nravi@example.com\r\n";

describe("remove duplicate lines", () => {
	test("keeps the first copy in the original order", () => {
		const result = dedupeLines(list, base);
		expect(result.lines).toEqual(["asha@example.com", "lin@example.com", "Asha@example.com", "ravi@example.com"]);
		expect(result).toMatchObject({ total: 7, distinct: 4, extraCopies: 3, blank: 0 });
	});
	test("ignoring case merges Asha and asha", () => {
		expect(dedupeLines(list, { ...base, caseSensitive: false }).lines).toEqual(["asha@example.com", "lin@example.com", "ravi@example.com"]);
	});
	test("without trimming a trailing space makes a different line", () => {
		expect(dedupeLines(list, { ...base, trim: false }).distinct).toBe(5);
	});
	test("only single, only repeated (uniq -u and uniq -d)", () => {
		expect(dedupeLines(list, { ...base, show: "single" }).lines).toEqual(["Asha@example.com"]);
		expect(dedupeLines(list, { ...base, show: "repeated" }).lines).toEqual(["asha@example.com", "lin@example.com", "ravi@example.com"]);
	});
	test("blank lines are never duplicates of each other", () => {
		expect(dedupeLines("a\n\nb\n\na", base)).toMatchObject({ lines: ["a", "", "b", ""], blank: 2, extraCopies: 1 });
		expect(dedupeLines("a\n\nb\n\na", { ...base, removeBlank: true }).lines).toEqual(["a", "b"]);
	});
	test("the same letter in two Unicode spellings is one line", () => {
		expect(dedupeLines("caf\u00e9\ncafe\u0301", base).lines).toHaveLength(1);
	});
	test("empty input", () => {
		expect(dedupeLines("", base)).toMatchObject({ lines: [], total: 0 });
	});
});
