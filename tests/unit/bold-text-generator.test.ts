import { describe, expect, it } from "bun:test";
import { styleText, type StyleId } from "@/lib/text/unicode-styles";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

describe("styled letters (bold, italic, cursive, bubble)", () => {
	const compatible: StyleId[] = [
		"bold-serif", "bold-sans", "bold-italic-serif", "bold-italic-sans", "bold-script", "bold-fraktur", "italic-serif", "italic-sans", "script", "circled",
	];
	// Unicode itself records which plain letter each of these stands for (NFKC).
	for (const id of compatible) {
		it(`${id}: every letter is assigned and maps back to itself`, () => {
			const { text } = styleText(LETTERS, id);
			expect(text).not.toMatch(/\p{Cn}/u);
			expect(Array.from(text)).toHaveLength(52);
			expect(text.normalize("NFKC")).toBe(LETTERS);
		});
	}

	it("matches single code points from the charts", () => {
		expect(styleText("A", "bold-serif").text).toBe("\u{1D400}");
		expect(styleText("h", "italic-serif").text).toBe("\u210E");
		expect(styleText("B", "script").text).toBe("\u212C");
		expect(styleText("9", "bold-sans").text).toBe("\u{1D7F5}");
		expect(styleText("10", "circled").text).toBe("\u2460\u24EA");
		expect(styleText("aZ", "squared-black").text).toBe("\u{1F170}\u{1F189}");
	});

	it("keeps accents on the styled letter and reports what has no style", () => {
		expect(styleText("é", "bold-serif")).toEqual({ text: "\u{1D41E}\u0301", unchanged: [] });
		expect(styleText("Año 2026 नमस्ते", "italic-serif").unchanged).toEqual(["2", "0", "6", "न", "म", "स", "त"]);
	});

	it("small caps keep real capitals unless all letters are asked for", () => {
		expect(styleText("Rome", "small-caps").text).toBe("Rᴏᴍᴇ");
		expect(styleText("Rome", "all-small-caps").text).toBe("ʀᴏᴍᴇ");
	});
});
