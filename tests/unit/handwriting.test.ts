import { describe, expect, test } from "bun:test";
import { geometry, layout, pagesOf } from "@/lib/text/handwriting";

const measure = (text: string) => [...text].length * 10;
const texts = (lines: { text: string }[][]) => lines.map((line) => line.map((word) => word.text).join(" "));

describe("text on handwriting paper", () => {
	test("wraps between words and keeps blank lines", () => {
		expect(texts(layout("one two three\n\nfour", measure, 80))).toEqual(["one two", "three", "", "four"]);
	});
	test("cuts a word that is wider than the line", () => {
		expect(texts(layout("ab abcdefghijkl z", measure, 50))).toEqual(["ab", "abcde", "fghij", "kl z"]);
		expect(texts(layout("abc", measure, 5)).join("")).toBe("abc");
	});
	test("keeps the indent of a paragraph", () => {
		expect(layout("a\n   b c", measure, 200)[1]).toEqual([{ text: "b", x: 30 }, { text: "c", x: 50 }]);
	});
	test("fills pages and drops an empty last one", () => {
		const lines = layout("a\nb\nc\nd\n\n\n", measure, 100);
		expect(pagesOf(lines, 2).map((page) => page.length)).toEqual([2, 2]);
		expect(pagesOf(layout("", measure, 100), 2)).toHaveLength(1);
	});
	test("lines stay on the paper", () => {
		for (const gap of [6, 9, 15]) {
			const { top, step, rows } = geometry({ paper: "margin", gap, size: 85 });
			expect(top + (rows - 1) * step).toBeLessThan(1754 - 14);
			expect(rows).toBeGreaterThan(14);
		}
	});
});
