import { describe, expect, it } from "bun:test";
import { countText, countWords, formatSeconds, parseSpeed, secondsFor } from "@/lib/text/count";

describe("word counter", () => {
	it("counts a short text the way a person would", () => {
		// 4 + 5 words; 47 characters with 7 spaces and 1 line break.
		const text = "Tea is ready now.\nDon't let the well-known cup go cold.";
		expect(countText(text)).toEqual({
			words: 11,
			characters: text.length,
			charactersNoSpaces: text.replace(/\s/g, "").length,
			sentences: 2,
			paragraphs: 2,
			lines: 2,
		});
	});

	it("counts hyphenated words once and loose dashes not at all", () => {
		expect(countWords("state-of-the-art")).toBe(1);
		expect(countWords("wait - what")).toBe(2);
		expect(countWords("one—two--three")).toBe(3);
		expect(countWords("3.14 and 9 a.m.")).toBe(4);
		expect(countWords("   \n ")).toBe(0);
	});

	it("counts paragraphs by line or by empty line", () => {
		const text = "One\nstill one\n\nTwo\n\n\n";
		expect(countText(text, "line").paragraphs).toBe(3);
		expect(countText(text, "blank").paragraphs).toBe(2);
		expect(countText("", "line").paragraphs).toBe(0);
	});

	it("counts an emoji and an accented letter as one character", () => {
		expect(countText("👨‍👩‍👧e\u0301").characters).toBe(2);
	});

	it("works out times", () => {
		expect(secondsFor(238, 238)).toBe(60);
		expect(secondsFor(1000, 130)).toBe(462); // 461.5 seconds
		expect(formatSeconds(462)).toBe("7 min 42 s");
		expect(formatSeconds(0)).toBe("0 s");
		expect(formatSeconds(3700)).toBe("1 h 1 min");
	});

	it("rejects unusable speeds", () => {
		expect(parseSpeed("")).toBeNull();
		expect(parseSpeed("0")).toBeNull();
		expect(parseSpeed("99999")).toBeNull();
		expect(parseSpeed("200")).toBe(200);
	});
});
