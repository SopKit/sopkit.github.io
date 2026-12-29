import { describe, expect, it } from "bun:test";
import { codePointsToText, textToCodePoints } from "@/lib/dev/code-points";

describe("code points", () => {
	it("writes the notations given in the Unicode Standard for U+1F600", () => {
		expect(textToCodePoints("A😀")).toBe("U+0041 U+1F600");
		expect(textToCodePoints("😀", "UTF-8 bytes")).toBe("F0 9F 98 80");
		expect(textToCodePoints("😀", "UTF-16 code units")).toBe("D83D DE00");
		expect(textToCodePoints("é😀", "JavaScript escapes")).toBe("\\u00E9\\u{1F600}");
		expect(textToCodePoints("€", "HTML references")).toBe("&#x20AC;");
		expect(textToCodePoints("€", "Decimal")).toBe("8364");
	});
	it("reads every notation, including a surrogate pair", () => {
		for (const input of ["U+1F600", "u+1f600", "0x1F600", "1F600", "\\u{1F600}", "\\uD83D\\uDE00", "D83D DE00", "&#x1F600;", "&#128512;"]) {
			expect(codePointsToText(input)).toBe("😀");
		}
		expect(codePointsToText("U+0041, U+0042;U+0043")).toBe("ABC");
	});
	it("keeps the parts of a joined emoji", () => {
		expect(textToCodePoints("👩‍💻")).toBe("U+1F469 U+200D U+1F4BB");
		expect(codePointsToText("U+1F469 U+200D U+1F4BB")).toBe("👩‍💻");
	});
	it("refuses lone surrogates, numbers past the end and non-numbers", () => {
		expect(() => codePointsToText("D83D")).toThrow("half of a UTF-16 surrogate pair");
		expect(() => codePointsToText("U+110000")).toThrow("above U+10FFFF");
		expect(() => codePointsToText("hello")).toThrow("Cannot read “hello”");
	});
});
