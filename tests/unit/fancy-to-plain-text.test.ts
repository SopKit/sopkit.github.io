import { describe, expect, it } from "bun:test";
import { looksUpsideDown, styleText, toPlainText, type StyleId } from "@/lib/text/unicode-styles";

describe("fancy text to plain text", () => {
	it("undoes every style this site can make", () => {
		const text = "Quick Fox Jumps";
		const sameCase: StyleId[] = ["bold-serif", "bold-sans", "bold-script", "bold-fraktur", "italic-serif", "italic-sans", "script", "small-caps", "circled"];
		for (const id of sameCase) expect(toPlainText(styleText(text, id).text).text).toBe(text);
		expect(toPlainText(styleText(text, "all-small-caps").text).text).toBe("quick fox jumps");
		for (const id of ["circled-black", "squared", "squared-black"] as StyleId[]) {
			expect(toPlainText(styleText(text, id).text).text).toBe("QUICK FOX JUMPS");
		}
	});

	it("leaves real symbols, accents, flags and other alphabets alone", () => {
		const text = "½ cup, 5 m², café™ 🇮🇳 हिन्दी … ﬁ";
		expect(toPlainText(text)).toMatchObject({ text, letters: 0, marks: 0 });
	});

	it("removes strike-through, underline and stacked marks", () => {
		expect(toPlainText("s̶o̶l̶d̶ o̲u̲t̲").text).toBe("sold out");
		expect(toPlainText("T\u0337\u0322\u031b\u034e\u0303est").text).toBe("Test");
		expect(toPlainText("s̶o̶", { removeMarks: false }).text).toBe("s̶o̶");
	});

	it("turns upside-down text over", () => {
		const flipped = "¿ǝɯıʇ ʇɐɥʍ";
		expect(looksUpsideDown(flipped)).toBe(true);
		expect(looksUpsideDown("plain words")).toBe(false);
		expect(toPlainText(flipped, { turnOver: true }).text).toBe("what time?");
	});

	it("reads full-width and superscript letters and drops the emoji selector", () => {
		expect(toPlainText("Ｓａｌｅ ᵗⁱⁿʸ 🅰️⑫").text).toBe("Sale tiny A12");
	});
});
