import { describe, expect, it } from "bun:test";
import { bytesToText, characterRows, parseBytes, textToBase } from "@/lib/dev/text-bytes";

describe("text to binary", () => {
	it("writes ASCII letters as eight bits", () => {
		expect(textToBase("Hi", 2)).toBe("01001000 01101001");
		expect(textToBase("Hi", 16)).toBe("48 69");
		expect(textToBase("Hi", 8)).toBe("110 151");
		expect(textToBase("Hi", 10)).toBe("72 105");
		expect(textToBase("Hi", 2, "none")).toBe("0100100001101001");
	});
	it("uses the UTF-8 bytes of other characters", () => {
		// The Unicode Standard, table 3-7: U+20AC is E2 82 AC, U+1F600 is F0 9F 98 80.
		expect(textToBase("€", 2)).toBe("11100010 10000010 10101100");
		expect(textToBase("😀", 16)).toBe("F0 9F 98 80");
		expect(characterRows("é😀").map((row) => [row.codePoint, row.bytes.length])).toEqual([["U+00E9", 2], ["U+1F600", 4]]);
	});
	it("decodes spaced, joined and prefixed input", () => {
		expect(bytesToText(parseBytes("01001000 01101001", 2)).text).toBe("Hi");
		expect(bytesToText(parseBytes("0100100001101001", 2)).text).toBe("Hi");
		expect(bytesToText(parseBytes("0x48, 0x69", 16)).text).toBe("Hi");
		expect(bytesToText(parseBytes("f09f9880", 16)).text).toBe("😀");
		expect(bytesToText(parseBytes("1001000 1101001", 2)).text).toBe("Hi");
	});
	it("explains wrong digits, missing digits and bytes that are not UTF-8", () => {
		expect(() => parseBytes("01002000", 2)).toThrow("“2” is not a binary digit");
		expect(() => parseBytes("010010000110100", 2)).toThrow("15 digits");
		expect(() => parseBytes("300", 10)).toThrow("larger than one byte");
		expect(bytesToText(parseBytes("11111111", 2)).exact).toBe(false);
	});
});
