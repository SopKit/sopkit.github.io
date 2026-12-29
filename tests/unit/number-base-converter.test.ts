import { describe, expect, it } from "bun:test";
import { bitLength, digitRange, fixedWidth, groupDigits, MAX_DIGITS, parseInBase, toBase } from "@/lib/units/number-base";
import { rat } from "@/lib/units/rational";

const convert = (text: string, from: number, to: number) => {
	const parsed = parseInBase(text, from);
	if (parsed.ok === false) throw new Error(parsed.error);
	return toBase(parsed.value, to);
};
const errorOf = (text: string, base: number) => {
	const parsed = parseInBase(text, base);
	return parsed.ok === false ? parsed.error : null;
};

describe("whole numbers", () => {
	it("matches known values, hex to octal included", () => {
		expect(convert("FF", 16, 8).text).toBe("377");
		expect(convert("DEADBEEF", 16, 10).text).toBe("3735928559");
		expect(convert("755", 8, 2).text).toBe("111101101");
		expect(convert("755", 8, 16).text).toBe("1ED");
		expect(convert("zz", 36, 10).text).toBe("1295");
		expect(convert("-128", 10, 16).text).toBe("-80");
	});

	it("agrees with BigInt in every base for a number past 2^53", () => {
		const n = 2n ** 200n + 12345678901234567890n;
		for (let base = 2; base <= 36; base++) {
			expect(toBase(rat(n), base)).toEqual({ text: n.toString(base).toUpperCase(), exact: true });
			expect(parseInBase(n.toString(base), base)).toEqual({ ok: true, value: rat(n) });
		}
	});

	it("reads prefixes, separators and pasted grouping", () => {
		expect(convert("0xdead_beef", 16, 16).text).toBe("DEADBEEF");
		expect(convert("#ff", 16, 10).text).toBe("255");
		expect(convert("0b1111 0000", 2, 10).text).toBe("240");
		expect(convert("0o17", 8, 10).text).toBe("15");
		expect(convert("1,234,567", 10, 10).text).toBe("1234567");
	});

	it("names the digit that does not belong", () => {
		expect(errorOf("12", 2)).toBe('"2" is not a base-2 digit. Base 2 uses 0 to 1.');
		expect(errorOf("1G", 16)).toContain("A to F");
		expect(errorOf("1.2.3", 10)).toContain("only one point");
		expect(errorOf("", 8)).toContain("0 to 7");
		expect(errorOf("1".repeat(MAX_DIGITS + 1), 2)).toContain("4001 digits");
		expect(digitRange(11)).toBe("0 to 9 and A");
	});
});

describe("fractions", () => {
	it("converts fractions that end", () => {
		// A.8 hex = 10 + 8/16
		expect(convert("A.8", 16, 10)).toEqual({ text: "10.5", exact: true });
		expect(convert("0.1", 2, 10)).toEqual({ text: "0.5", exact: true });
		expect(convert("-12.4", 8, 10)).toEqual({ text: "-10.5", exact: true });
	});

	it("finds the repeating block of 0.1 and 1/3", () => {
		// 0.1 = 0.0(0011) in binary, the reason 0.1 + 0.2 is not 0.3 in floating point.
		const tenth = convert("0.1", 10, 2);
		expect(tenth.exact).toBe(false);
		expect(tenth.repeats).toBe("0011");
		expect(tenth.text.startsWith("0.000110011")).toBe(true);
		expect(convert("0.1", 3, 10).repeats).toBe("3");
		expect(convert("0.1", 3, 10).text).toBe("0.333333333333333333333333");
	});

	it("cuts a fraction whose repeating block is too long", () => {
		const long = convert("0.0123456789", 10, 2);
		expect(long.exact).toBe(false);
		expect(long.repeats).toBeUndefined();
		expect(long.text.split(".")[1]).toHaveLength(64);
	});
});

describe("registers", () => {
	it("shows two's complement", () => {
		expect(fixedWidth(rat(-1), 8)).toEqual({ fits: true, unsigned: "255", signed: "-1", hex: "FF", binary: "11111111" });
		expect(fixedWidth(rat(0xdeadbeef), 32)?.signed).toBe("-559038737");
		expect(fixedWidth(rat(-128), 8)?.hex).toBe("80");
		expect(fixedWidth(rat(2n ** 63n), 64)?.signed).toBe("-9223372036854775808");
	});

	it("says when the number does not fit", () => {
		expect(fixedWidth(rat(256), 8)).toEqual({ fits: false });
		expect(fixedWidth(rat(-129), 8)).toEqual({ fits: false });
		expect(fixedWidth(rat(1, 2), 8)).toBeNull();
	});

	it("counts bits", () => {
		expect(bitLength(rat(0))).toBe(1);
		expect(bitLength(rat(255))).toBe(8);
		expect(bitLength(rat(256))).toBe(9);
		expect(bitLength(rat(1, 2))).toBeNull();
	});
});

it("groups digits from the point outwards", () => {
	expect(groupDigits("111101101", 2)).toBe("1 1110 1101");
	expect(groupDigits("-1234567.12345", 10)).toBe("-1 234 567.123 45");
	expect(groupDigits("377", 8)).toBe("377");
});
