import { describe, expect, test } from "bun:test";
import { asciiNote, decodeText, encodeText } from "@/lib/text/base-convert";

describe("codes to text", () => {
	test("codes without a separator are cut when only one reading is possible", () => {
		expect(decodeText("72101108108111", 10, "code-points")).toMatchObject({ output: "Hello", note: expect.stringContaining("not separated") });
		expect(decodeText("72101108108111", 10, "bytes").output).toBe("Hello");
		// 128512 is one code point, so it is not cut.
		expect(decodeText("128512", 10, "code-points")).toEqual({ output: "😀", note: undefined });
		expect(() => decodeText("99999999", 10, "code-points")).not.toThrow();
		expect(() => decodeText("20000000", 10, "code-points")).toThrow("space or a comma");
	});
	test("HTML codes and leading zeros", () => {
		expect(decodeText("&#72;&#105;", 10, "code-points").output).toBe("Hi");
		expect(decodeText("072 105", 10, "code-points").output).toBe("Hi");
	});
	test("names what is not ASCII", () => {
		expect(asciiNote("Zoë", "code-points")).toContain("127: ë");
		expect(asciiNote("plain", "bytes")).toBeUndefined();
	});
	test("codes that run together are flagged when written", () => {
		expect(encodeText("Hi", 10, "none", "code-points")).toMatchObject({ output: "72105", note: expect.stringContaining("cannot be told apart") });
	});
});

describe("bytes as other programs print them", () => {
	test("hex", () => {
		for (const source of ["48-65-6C-6C-6F", "48:65:6c:6c:6f", "\\x48\\x65\\x6c\\x6c\\x6f", "0x48, 0x65, 0x6C, 0x6C, 0x6F", "0x480x650x6C0x6C0x6F", "%48%65%6c%6c%6f"]) expect(decodeText(source, 16).output).toBe("Hello");
		expect(decodeText("caf\\xc3\\xa9", 16).output).toBe("café");
	});
	test("octal escapes as Git prints file names", () => {
		// Python: ''.join('\\%03o' % b if b > 127 else chr(b) for b in "docs/é.txt".encode())
		expect(decodeText("docs/\\303\\251.txt", 8).output).toBe("docs/é.txt");
		expect(decodeText("\\110 \\151", 8).output).toBe("Hi");
		expect(decodeText("110 145 154 154 157", 8).output).toBe("Hello");
	});
	test("UTF-16 gets a hint", () => {
		expect(decodeText("0048 0069", 16).note).toContain("UTF-16");
	});
});
