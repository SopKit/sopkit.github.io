import { describe, expect, test } from "bun:test";
import { EFF_WORDS } from "@/lib/security/eff-wordlist";
import { makePassphrase, passphraseBits, passphraseResult } from "@/lib/security/random-values";

describe("EFF word list", () => {
	test("has one word for every roll of five dice, and no word starts another", () => {
		expect(EFF_WORDS).toHaveLength(6 ** 5);
		expect(new Set(EFF_WORDS).size).toBe(7776);
		// First and last lines of the published list: 11111 abacus, 66666 zoom.
		expect([EFF_WORDS[0], EFF_WORDS.at(-1)]).toEqual(["abacus", "zoom"]);
		const sorted = [...EFF_WORDS].sort();
		expect(sorted.filter((word, i) => i > 0 && word.startsWith(sorted[i - 1]))).toEqual([]);
	});
});

describe("passphrases", () => {
	test("use the settings", () => {
		const words = new Set(EFF_WORDS);
		for (let i = 0; i < 50; i++) {
			const parts = makePassphrase(EFF_WORDS, { count: 6, separator: " " }).split(" ");
			expect(parts).toHaveLength(6);
			expect(parts.every((part) => words.has(part))).toBe(true);
		}
		expect(makePassphrase(["pine", "oak"], { count: 3, separator: ".", capitals: true, digit: true })).toMatch(/^(Pine|Oak)(\.(Pine|Oak)){2}\d$/);
	});

	test("strength is words times log2 of the list", () => {
		expect(passphraseBits(7776, 6)).toBeCloseTo(77.55, 2); // 6 x 12.925, the figure EFF gives
		expect(passphraseBits(7776, 5, true)).toBeCloseTo(67.95, 2);
		const [, strength] = passphraseResult(EFF_WORDS, { count: "6", separator: "Space" });
		expect(strength.text).toContain("77.5 bits: 6 words from a list of 7,776");
	});

	test("a wrong number of words is explained", () => {
		expect(() => passphraseResult(EFF_WORDS, { count: "" })).toThrow("Words: enter a whole number from 3 to 20.");
		expect(() => passphraseResult(EFF_WORDS, { count: "2.5" })).toThrow("whole number");
	});
});
