import { describe, expect, test } from "bun:test";
import { countWords, mendText, pageText, readingTime, withoutRunningLines } from "@/lib/pdf/word-count";

const words = (text: string, split = false) => countWords(text, split).words;

describe("counting words of a PDF page", () => {
	test("pieces of a line are joined as they are", () => {
		// A capital in another font is a piece of its own, not a word of its own.
		expect(pageText([{ str: "H" }, { str: "ello" }, { str: " " }, { str: "world", hasEOL: true }, { str: "again" }])).toBe("Hello world\nagain");
	});
	test("a word cut at the end of a line is one word", () => {
		expect(mendText("an exam-\nple of")).toBe("an example of");
		expect(words("an exam-\nple of a word")).toBe(5);
		expect(words("a well-\nknown fact")).toBe(3);
		expect(mendText("2020-\n2021")).toBe("2020-2021");
		expect(mendText("co\u00ADop\u00AD\nerate")).toBe("cooperate");
	});
	test("a dash at the end of a line does not join words", () => {
		expect(words("one thing -\nanother")).toBe(3);
	});
	test("joined letters are written out", () => {
		expect(mendText("e\uFB03cient \uFB02oor of\uFB01ce")).toBe("efficient floor office");
		expect(countWords("\uFB01x")).toEqual({ words: 1, characters: 3, letters: 3 });
	});
	test("hyphens, slashes, apostrophes and numbers", () => {
		expect(words("state-of-the-art and/or don't 3.14 https://example.com/a-b")).toBe(5);
		expect(words("state-of-the-art design", true)).toBe(5);
	});
	test("dot leaders and bullets are not words", () => {
		expect(words("Introduction . . . . . . . . 4\n• item – done")).toBe(4);
	});
	test("scripts without blanks", () => {
		expect(words("日本語 ok")).toBe(4);
		expect(words("मेरा भारत महान")).toBe(3);
		expect(words("ภาษาไทย")).toBe(2);
	});
	test("characters with single blanks and without any", () => {
		expect(countWords("ab   cd\n\nef")).toMatchObject({ characters: 8, letters: 6 });
		expect(countWords("  \n ")).toEqual({ words: 0, characters: 0, letters: 0 });
	});
	test("repeating headers and page numbers can be left out", () => {
		const pages = [1, 2, 3, 4].map((n) => `Annual Report 2026\nText of part ${"abcd"[n - 1]} goes here\n${n}`);
		expect(withoutRunningLines(pages)).toEqual(["a", "b", "c", "d"].map((part) => `Text of part ${part} goes here`));
		expect(withoutRunningLines(["Title\nBody"])).toEqual(["Title\nBody"]);
	});
	test("reading time", () => {
		expect([40, 200, 1500, 24_400].map(readingTime)).toEqual(["under 1 minute", "about 1 minute", "about 8 minutes", "about 2 h 2 min"]);
	});
});
