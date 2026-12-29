import { describe, expect, test } from "bun:test";
import { convertNumbers, type NumberOptions } from "@/lib/text/base-convert";
import { workOut } from "@/lib/text/base-working";

type Base = 2 | 8 | 10 | 16;
const out = (input: string, from: Base, to: Base, options: NumberOptions = {}) => convertNumbers(input, from, to, "space", options).output;

// Expected values come from Python's int(text, base) and format(), not from this code.
describe("number converters", () => {
	test("every pair of bases, with leading zeros and values above 2^53", () => {
		expect(out("0 1 1010 00001111 10000000000000000000000000000000000000000000000000001", 2, 10)).toBe("0 1 10 15 4503599627370497");
		expect(out("0 7 10 0017 755 400000000000000001 1777777777777777777777", 8, 10)).toBe("0 7 8 15 493 9007199254740993 18446744073709551615");
		expect(out("0 7 10 0017 755", 8, 16)).toBe("0 7 8 F 1ED");
		expect(out("0 7 10 007 255 1024 9007199254740993", 10, 8)).toBe("0 7 12 7 377 2000 400000000000000001");
		expect(out("0 7 10 007 255 1024 9007199254740993", 10, 16)).toBe("0 7 A 7 FF 400 20000000000001");
		expect(out("0 F 1a 00ff 1F4 20000000000001", 16, 10)).toBe("0 15 26 255 500 9007199254740993");
		expect(out("0 1 1010 11111111", 2, 8)).toBe("0 1 12 377");
	});
	test("prefixes, suffixes, plus and minus", () => {
		expect(out("0b1010 1010b +101 -101 −101", 2, 10)).toBe("10 10 5 -5 -5");
		expect(out("0xDF DFh #df 0XdF", 16, 10)).toBe("223 223 223 223");
	});
	test("a comma can group the digits of one number", () => {
		expect(convertNumbers("1,024", 10, 2, "space")).toMatchObject({ output: "10000000000", note: expect.stringContaining("one number") });
		expect(out("1,00,000", 10, 16)).toBe("186A0");
		expect(convertNumbers("128,255", 10, 2, "space")).toMatchObject({ output: "10000000 11111111", note: expect.stringContaining("2 numbers") });
		expect(convertNumbers("10, 20, 30", 10, 2, "space").note).toBeUndefined();
	});
	test("spaces inside one binary number", () => {
		expect(convertNumbers("1111 0000", 2, 10, "space")).toMatchObject({ output: "15 0", note: expect.stringContaining("2 separate numbers") });
		expect(out("1111 0000\n1010", 2, 10, { onePerLine: true })).toBe("240 10");
		expect(out("1,234,567", 10, 16, { onePerLine: true })).toBe("12D687");
	});
	test("the bytes of one hex number stay together", () => {
		expect(convertNumbers("1F4, F", 16, 2, "newline")).toMatchObject({ output: "00000001 11110100\n00001111", numbers: 2 });
		expect(convertNumbers("1F4 F", 16, 2, "none").output).toBe("000000011111010000001111");
	});
});

// Python struct: pack('>b', -5) = fb, pack('>h', -300) = fed4, pack('>i', -1) = ffffffff.
describe("two's complement", () => {
	test("negative numbers in a fixed size", () => {
		expect(out("-5 5 -128 127", 10, 2, { width: 8 })).toBe("11111011 00000101 10000000 01111111");
		expect(out("-300 -1", 10, 16, { width: 16 })).toBe("FED4 FFFF");
		expect(out("-1", 10, 16, { width: 32 })).toBe("FFFFFFFF");
		expect(out("-1", 10, 8, { width: 8 })).toBe("377");
	});
	test("reads them back", () => {
		expect(out("11111011 00000101", 2, 10, { width: 8 })).toBe("-5 5");
		expect(out("FED4", 16, 10, { width: 16 })).toBe("-300");
		expect(out("8000000000000000", 16, 10, { width: 64 })).toBe("-9223372036854775808");
	});
	test("says when a number does not fit", () => {
		expect(() => out("256", 10, 2, { width: 8 })).toThrow("does not fit in 8 bits, which hold −128 to 255");
		expect(() => out("-129", 10, 2, { width: 8 })).toThrow("−129");
		expect(() => out("1FF", 16, 10, { width: 8 })).toThrow("needs 9 bits");
	});
});

describe("step by step", () => {
	test("binary to decimal adds place values", () => {
		const steps = workOut("1101", 2, 10);
		expect(steps?.rows).toEqual([["1", "2³ = 8", "8"], ["1", "2² = 4", "4"], ["0", "2¹ = 2", "0"], ["1", "2⁰ = 1", "1"]]);
		expect(steps?.result).toBe("8 + 4 + 1 = 13.");
	});
	test("decimal to hex keeps remainders", () => {
		const steps = workOut("500", 10, 16);
		expect(steps?.rows).toEqual([["500 ÷ 16", "31", "4"], ["31 ÷ 16", "1", "15 = F"], ["1 ÷ 16", "0", "1"]]);
		expect(steps?.result).toBe("Read the remainders from the last row up: 1F4.");
	});
	test("groups of bits", () => {
		expect(workOut("111110100", 2, 16)?.rows).toEqual([["0001", "1", "1"], ["1111", "8 + 4 + 2 + 1", "F"], ["0100", "4", "4"]]);
		expect(workOut("755", 8, 2)?.result).toBe("Put together: 111 101 101.");
		expect(workOut("377", 8, 16)?.result).toBe("011 111 111 becomes 1111 1111, which is FF.");
	});
	test("fixed size and zero", () => {
		expect(workOut("-5", 10, 2, 8)?.method).toStartWith("In 8 bits, −5 is stored as 256 − 5 = 251.");
		expect(workOut("11111011", 2, 10, 8)?.result).toEndWith("take away 256: the number is −5.");
		expect(workOut("0", 10, 2)?.result).toBe("Read the remainders from the last row up: 0.");
		expect(workOut("1".repeat(33), 2, 10)).toBeNull();
	});
});
