import { describe, expect, test } from "bun:test";
import { easyPins, makePin, pinResult } from "@/lib/security/random-values";

describe("easy PINs", () => {
	test("four digits: runs, repeats, years and the middle column", () => {
		const easy = easyPins(4);
		for (const pin of ["1234", "4321", "0000", "1111", "1212", "7890", "0987", "1990", "2026", "2580"]) expect(easy.has(pin)).toBe(true);
		for (const pin of ["1357", "4826", "1899", "2100", "1221"]) expect(easy.has(pin)).toBe(false);
		// 100 repeated pairs (with 0000 to 9999) + 20 runs + 200 years + 2 columns, minus 1919 and 2020, which are pairs already.
		expect(easy.size).toBe(100 + 20 + 200 + 2 - 2);
	});

	test("six digits: 123123, 121212 and 111111", () => {
		const easy = easyPins(6);
		for (const pin of ["123123", "121212", "111111", "654321", "890123"]) expect(easy.has(pin)).toBe(true);
		// 1,000 repeated blocks of three + 100 repeated pairs, of which 10 are in both, + 20 runs.
		expect(easy.size).toBe(1000 + 90 + 20);
	});
});

describe("PINs", () => {
	test("have the right length and are never on the skip list", () => {
		const skip = easyPins(4);
		for (let i = 0; i < 5000; i++) {
			const pin = makePin(4, skip);
			expect(pin).toMatch(/^\d{4}$/);
			expect(skip.has(pin)).toBe(false);
		}
	});

	test("the number of possible PINs is exact", () => {
		const [pins, strength] = pinResult({ digits: "4", count: "3", skipEasy: true });
		expect(pins.text.split("\n")).toHaveLength(3);
		expect(strength.text).toContain("9,680 possible PINs (13.2 bits), after leaving out 320 easy ones");
		expect(pinResult({ digits: 6, count: 1, skipEasy: false })[1].text).toContain("1,000,000 possible PINs (19.9 bits).");
	});

	test("wrong numbers are explained", () => {
		expect(() => pinResult({ digits: "2", count: 1 })).toThrow("Digits: enter a whole number from 3 to 32.");
	});
});
