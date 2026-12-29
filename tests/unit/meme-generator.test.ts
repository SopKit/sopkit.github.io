import { describe, expect, test } from "bun:test";
import { fitText, wrapLines } from "../../src/lib/image/meme-text";

/** Every letter half as wide as it is tall. */
const measure = (text: string) => text.length * 0.5;

describe("meme captions", () => {
	test("whole words move to the next line", () => {
		expect(wrapLines("ONE TWO THREE FOUR", 4, measure)).toEqual(["ONE TWO", "THREE", "FOUR"]);
	});
	test("a word wider than the picture is cut, and typed line breaks are kept", () => {
		expect(wrapLines("ABCDEFGHIJ", 2, measure)).toEqual(["ABCD", "EFGH", "IJ"]);
		expect(wrapLines("A\nB", 10, measure)).toEqual(["A", "B"]);
	});
	test("a short caption gets the largest size", () => {
		expect(fitText("HI", { width: 400, height: 200 }, 60, measure)).toEqual({ lines: ["HI"], size: 60 });
	});
	test("a long caption shrinks until every line is inside the box", () => {
		const text = "WHEN THE TEST SUITE PASSES ON THE VERY FIRST RUN AND NOBODY BELIEVES IT";
		const { lines, size } = fitText(text, { width: 400, height: 100 }, 60, measure);
		expect(size).toBeLessThan(60);
		expect(lines.join(" ")).toBe(text);
		expect(lines.length * size * 1.1).toBeLessThanOrEqual(100);
		for (const line of lines) expect(measure(line) * size).toBeLessThanOrEqual(400);
	});
	test("no caption, no lines", () => expect(fitText("  ", { width: 9, height: 9 }, 5, measure).lines).toEqual([]));
});
