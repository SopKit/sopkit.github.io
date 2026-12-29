import { describe, expect, test } from "bun:test";
import { numberForms, readIndianNumber } from "@/lib/calculators/indian-number";

describe("Indian number format", () => {
	const forms = (t: string) => numberForms(readIndianNumber(t));
	test("commas both ways", () => expect(forms("12345678")).toMatchObject({ indian: "1,23,45,678", western: "12,345,678", short: "1.23 crore", westernShort: "12.35 million", lakh: "123.45678", crore: "1.2345678", million: "12.345678" }));
	test("reads commas, symbols and words", () => {
		expect(forms("₹ 1,23,45,678").western).toBe("12,345,678");
		expect(forms("35 lakh").indian).toBe("35,00,000");
		expect(forms("2.4 million").indian).toBe("24,00,000");
		expect(forms("1.5 lakh crore").western).toBe("1,500,000,000,000");
		expect(forms("Rs. 2.5 crore").indian).toBe("2,50,00,000");
	});
	test("rounds up to the next unit instead of 100 lakh", () => {
		expect(forms("9999999")).toMatchObject({ indian: "99,99,999", short: "1 crore" });
		expect(forms("99999").short).toBe("1 lakh");
		expect(forms("999999999").westernShort).toBe("1 billion");
	});
	test("small, negative and very long numbers", () => {
		expect(forms("-1234.5")).toMatchObject({ indian: "-1,234.5", short: "-1.23 thousand", words: "minus one thousand two hundred thirty-four" });
		expect(forms("0.05")).toMatchObject({ indian: "0.05", short: "0.05", lakh: "0.0000005" });
		expect(forms("123456789012345678").indian).toBe("1,23,45,67,89,01,23,45,678");
		expect(forms("123456789012345678").western).toBe("123,456,789,012,345,678");
	});
	test("explains what it cannot read", () => {
		for (const bad of ["", "abc", "12 dozen", "1.2.3", "1234567890123456789"]) expect(() => readIndianNumber(bad)).toThrow();
	});
});
