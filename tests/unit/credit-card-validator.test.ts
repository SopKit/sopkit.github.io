import { describe, expect, test } from "bun:test";
import { PUBLISHED_TEST_CARDS, checkCardNumber, madeUpTestNumber, passesLuhn } from "@/lib/utilities/card-number";

describe("card numbers", () => {
	test("empty is no verdict, dashes are ignored", () => {
		expect(checkCardNumber("")).toBeNull();
		expect(checkCardNumber(" - ")).toBeNull();
		expect(checkCardNumber("4111-1111-1111-1111")).toMatchObject({ luhn: true, error: null, expected: null });
	});
	test("published test cards", () => {
		const read = PUBLISHED_TEST_CARDS.map((c) => checkCardNumber(c.number));
		expect(read.map((r) => r?.luhn)).toEqual([true, true, true, true, true, true, true, true, false]);
		expect(read.map((r) => r?.pattern?.brand)).toEqual(["Visa", "Mastercard", "Mastercard", "American Express", "Discover or RuPay", "Diners Club", "JCB", "UnionPay", "Visa"]);
		expect(read.every((r) => r?.lengthOk)).toBe(true);
		expect(read[8]?.expected).toBe("2");
	});
	test("letters and wrong lengths", () => {
		expect(checkCardNumber("4242x")?.error).toContain("digits only");
		expect(checkCardNumber("42424242")?.error).toContain("12 to 19");
		expect(passesLuhn("0000000000000000")).toBe(false);
	});
	test("made-up numbers", () => {
		for (let i = 0; i < 300; i++) {
			const good = madeUpTestNumber(Math.random, true);
			expect(good).toMatch(/^400000\d{10}$/);
			expect(passesLuhn(good)).toBe(true);
			expect(passesLuhn(madeUpTestNumber(Math.random, false))).toBe(false);
		}
	});
});
