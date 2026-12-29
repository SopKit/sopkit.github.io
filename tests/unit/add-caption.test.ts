import { describe, expect, test } from "bun:test";
import { wrapText } from "../../src/lib/image/text-draw";

/** Every letter is 10 wide. */
const widthOf = (line: string) => line.length * 10;

describe("caption lines", () => {
	test("breaks between words when a line is full", () => {
		expect(wrapText("the quick brown fox jumps", 100, widthOf)).toEqual(["the quick", "brown fox", "jumps"]);
	});
	test("keeps typed line breaks, empty lines included", () => {
		expect(wrapText("one\n\ntwo", 100, widthOf)).toEqual(["one", "", "two"]);
	});
	test("cuts a word that is longer than a line", () => {
		expect(wrapText("abcdefghijklmnop q", 50, widthOf)).toEqual(["abcde", "fghij", "klmno", "p q"]);
	});
	test("a room smaller than one letter does not loop forever", () => {
		expect(wrapText("abc", 1, widthOf)).toEqual(["a", "b", "c"]);
	});
});
