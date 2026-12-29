import { describe, expect, test } from "bun:test";
import { convertNumbers, decodeText, encodeText } from "@/lib/text/base-convert";

describe("text to bytes", () => {
	// UTF-8 forms from the Unicode charts: é U+00E9, न U+0928, 😀 U+1F600.
	test("accents, Hindi and emoji use their UTF-8 bytes", () => {
		expect(encodeText("é", 16, "space").output).toBe("C3 A9");
		expect(encodeText("न", 16, "space").output).toBe("E0 A4 A8");
		expect(encodeText("😀", 16, "none").output).toBe("F09F9880");
		expect(encodeText("é", 8, "space").output).toBe("303 251");
		expect(encodeText("é", 2, "comma").output).toBe("11000011, 10101001");
	});
	test("plain ASCII", () => {
		expect(encodeText("SopKit", 16, "space").output).toBe("53 6F 70 4B 69 74");
		expect(encodeText("SopKit", 8, "space").output).toBe("123 157 160 113 151 164");
	});
	test("decimal codes can be code points or bytes", () => {
		expect(encodeText("é😀", 10, "space", "code-points").output).toBe("233 128512");
		expect(encodeText("é😀", 10, "space", "bytes").output).toBe("195 169 240 159 152 128");
	});
	test("round trips in every base", () => {
		const text = "Zoë नमस्ते 😀\n\tend";
		for (const base of [2, 8, 10, 16] as const) expect(decodeText(encodeText(text, base, "space").output, base).output).toBe(text);
		expect(decodeText(encodeText(text, 10, "newline", "code-points").output, 10, "code-points").output).toBe(text);
	});
});

describe("bytes to text", () => {
	test("reads unbroken runs and prefixes", () => {
		expect(decodeText("48656C6C6F", 16).output).toBe("Hello");
		expect(decodeText("0x48 0x69", 16).output).toBe("Hi");
		expect(decodeText("0100100001101001", 2).output).toBe("Hi");
	});
	test("explains what is wrong", () => {
		expect(() => decodeText("48 6G", 16)).toThrow("G");
		expect(() => decodeText("300", 10)).toThrow("larger than one byte");
		expect(() => decodeText("1114112", 10, "code-points")).toThrow("1114111");
		expect(() => decodeText("55357 56832", 10, "code-points")).toThrow("surrogate");
		expect(decodeText("E9", 16)).toEqual({ output: "\ufffd", note: expect.stringContaining("not valid UTF-8") });
	});
});

describe("numbers", () => {
	test("a hex number is one number, not a row of bytes", () => {
		expect(convertNumbers("DEADBEEF", 16, 10, "space").output).toBe("3735928559");
		expect(convertNumbers("FF 80 2A 10 400", 16, 10, "space").output).toBe("255 128 42 16 1024");
		expect(convertNumbers("0x1FF", 16, 8, "space").output).toBe("777");
	});
	test("64-bit values keep every digit", () => {
		expect(convertNumbers("FFFFFFFFFFFFFFFF", 16, 10, "space").output).toBe("18446744073709551615");
		expect(convertNumbers("18446744073709551615", 10, 16, "space").output).toBe("FFFFFFFFFFFFFFFF");
		expect(convertNumbers("9007199254740993", 10, 2, "space").output).toBe(`1${"0".repeat(52)}1`);
	});
	test("hex to bits keeps whole bytes, bits to hex keeps leading zeros", () => {
		expect(convertNumbers("FF AA 55 42", 16, 2, "space").output).toBe("11111111 10101010 01010101 01000010");
		expect(convertNumbers("1F3", 16, 2, "space").output).toBe("00000001 11110011");
		expect(convertNumbers("00001111 101 1010", 2, 16, "space").output).toBe("0F 5 A");
	});
	test("octal follows the chmod example", () => {
		expect(convertNumbers("755", 8, 2, "space").output).toBe("111101101");
		expect(convertNumbers("377, 0o17", 8, 10, "comma").output).toBe("255, 15");
	});
	test("refuses digits of another base and fractions instead of cutting them", () => {
		expect(() => convertNumbers("102", 2, 10, "space")).toThrow("0 and 1");
		expect(() => convertNumbers("789", 8, 10, "space")).toThrow("0 to 7");
		expect(() => convertNumbers("3.5", 10, 2, "space")).toThrow("whole number");
		expect(convertNumbers("-5", 10, 2, "space").output).toBe("-101");
	});
});
