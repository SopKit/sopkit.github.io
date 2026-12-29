import { describe, expect, test } from "bun:test";
import { upcBars, upcCheckDigit, upcDigits, upcModules, upcScale, upcSize, UPC_SIZES } from "@/lib/utilities/upc";

describe("upc-barcode", () => {
	test("published check digits", () => {
		// 036000291452 is the standard textbook UPC; 012345678905 is the sample GS1 US prints.
		expect(upcCheckDigit("03600029145")).toBe(2);
		expect(upcCheckDigit("01234567890")).toBe(5);
		expect(upcDigits("0 36000 29145 2")).toBe("036000291452");
		expect(upcDigits("0036000291452")).toBe("036000291452");
	});
	test("wrong input is explained", () => {
		expect(() => upcDigits("036000291453")).toThrow("it is 2, not 3");
		expect(() => upcDigits("12345")).toThrow("You typed 5");
		expect(() => upcDigits("03600O29145")).toThrow("digits only");
		expect(() => upcDigits("4006381333931")).toThrow("13-digit EAN");
	});
	test("pattern: 95 modules, guards in place, 30 bars, odd parity left and even parity right", () => {
		const modules = upcModules("036000291452");
		expect(modules).toHaveLength(95);
		expect([modules.slice(0, 3), modules.slice(45, 50), modules.slice(-3)]).toEqual(["101", "01010", "101"]);
		const ones = (from: number, i: number) => [...modules.slice(from + i * 7, from + i * 7 + 7)].filter((bit) => bit === "1").length;
		for (let i = 0; i < 6; i++) {
			expect(ones(3, i) % 2).toBe(1);
			expect(ones(50, i) % 2).toBe(0);
		}
		expect(upcBars("036000291452")).toHaveLength(30);
	});
	test("printed sizes match the GS1 table (37.29, 29.83 and 74.58 mm wide with margins)", () => {
		const width = (label: string) => upcSize(upcScale(label), true).widthMm;
		expect(width(UPC_SIZES[0])).toBeCloseTo(37.29, 1);
		expect(width(UPC_SIZES[1])).toBeCloseTo(29.83, 1);
		expect(width(UPC_SIZES[3])).toBeCloseTo(74.58, 1);
	});
});
