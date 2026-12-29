import { describe, expect, test } from "bun:test";
import { CURRENCIES, applyCase, groupDigits, moneyWords, numberWords, parseFigure } from "../../src/lib/calculators/number-words";

const intl = (v: string, useAnd = false) => numberWords(parseFigure(v), { system: "international", useAnd });
const lakh = (v: string) => numberWords(parseFigure(v), { system: "indian", useAnd: false });
const money = (v: string, code: string) => {
	const currency = CURRENCIES.find((c) => c.code === code)!;
	return moneyWords(parseFigure(v), currency, { system: currency.system, useAnd: false });
};

describe("number-to-words-converter", () => {
	test("plain numbers", () => {
		expect(intl("0")).toBe("zero");
		expect(intl("13")).toBe("thirteen");
		expect(intl("1234567")).toBe("one million two hundred thirty-four thousand five hundred sixty-seven");
		expect(intl("-3.14")).toBe("minus three point one four");
		expect(intl("1000001")).toBe("one million one");
	});
	test("British and", () => {
		expect(intl("105", true)).toBe("one hundred and five");
		expect(intl("1005", true)).toBe("one thousand and five");
		expect(intl("100", true)).toBe("one hundred");
	});
	test("lakh and crore", () => {
		expect(lakh("100000")).toBe("one lakh");
		expect(lakh("1234567")).toBe("twelve lakh thirty-four thousand five hundred sixty-seven");
		expect(lakh("1000000000000")).toBe("one lakh crore");
	});
	test("keeps digits past 2^53", () => {
		expect(intl("9007199254740993")).toEndWith("seven hundred forty thousand nine hundred ninety-three");
	});
	test("money and cheque wording", () => {
		expect(applyCase(money("123456.50", "INR").cheque, "title")).toBe("Rupees One Lakh Twenty-Three Thousand Four Hundred Fifty-Six and Fifty Paise Only");
		expect(applyCase(money("1234.56", "USD").cheque, "sentence")).toBe("One thousand two hundred thirty-four and 56/100 dollars");
		expect(money("1.01", "GBP").plain).toBe("one pound and one penny");
		expect(money("0.75", "USD").plain).toBe("seventy-five cents");
		expect(money("1000", "USD").cheque).toBe("one thousand and 00/100 dollars");
	});
	test("figures", () => {
		expect(groupDigits("1234567", "indian")).toBe("12,34,567");
		expect(groupDigits("1234567", "international")).toBe("1,234,567");
	});
	test("input", () => {
		expect(parseFigure("₹ 1,23,456.50")).toEqual({ negative: false, whole: "123456", decimals: "50" });
		expect(parseFigure("-0").negative).toBe(false);
		expect(() => parseFigure("")).toThrow("Enter a number");
		expect(() => parseFigure("1e6")).toThrow("digits only");
		expect(() => money("5.999", "USD")).toThrow("two decimal places");
		expect(() => parseFigure("1".repeat(37))).toThrow("36 digits");
	});
});
