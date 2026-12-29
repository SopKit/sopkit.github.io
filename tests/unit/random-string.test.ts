import { describe, expect, test } from "bun:test";
import { makeString, randomHexResult, randomStringResult } from "@/lib/security/random-values";

describe("random strings", () => {
	test("sets, length and number", () => {
		const [strings, strength] = randomStringResult({ length: "12", count: "4", set: "Lowercase letters and digits", custom: "" });
		expect(strings.text.split("\n")).toHaveLength(4);
		for (const line of strings.text.split("\n")) expect(line).toMatch(/^[a-z0-9]{12}$/);
		expect(strength.text).toContain("62 bits each"); // 12 x log2(36) = 62.04
	});

	test("own characters: repeats count once, emoji stay whole", () => {
		const [string, strength] = randomStringResult({ length: 40, count: 1, custom: "aab🙂" });
		expect(string.text).toMatch(/^(a|b|🙂){40}$/u);
		expect(strength.text).toContain("each one of 3. A character you typed twice counts once.");
		expect(() => randomStringResult({ length: 5, count: 1, custom: "aaa" })).toThrow("at least two different ones");
	});

	test("every character of the alphabet is equally likely", () => {
		const alphabet = Array.from("ABCDEFG"); // 7 does not divide a power of two, so a plain remainder would be uneven
		const rounds = 140_000;
		const counts = new Map(alphabet.map((char) => [char, 0]));
		for (const char of makeString(alphabet, rounds)) counts.set(char, counts.get(char)! + 1);
		const chi = [...counts.values()].reduce((sum, count) => sum + (count - rounds / 7) ** 2 / (rounds / 7), 0);
		expect(chi).toBeLessThan(40); // 6 degrees of freedom
	});
});

describe("random hex", () => {
	test("length in bytes or digits, capitals and 0x", () => {
		expect(randomHexResult({ length: 32, unit: "Bytes", count: 1 })[0].text).toMatch(/^[0-9a-f]{64}$/);
		expect(randomHexResult({ length: 7, unit: "Hex digits", count: 1, upper: true, prefix: true })[0].text).toMatch(/^0x[0-9A-F]{7}$/);
		expect(randomHexResult({ length: 7, unit: "Hex digits", count: 1 })[1].text).toBe("7 hex digits = 28 bits each.");
		expect(randomHexResult({ length: 16, unit: "Bytes", count: 2 })[1].text).toBe("32 hex digits = 128 bits = 16 bytes each.");
		expect(() => randomHexResult({ length: 1025, unit: "Bytes", count: 1 })).toThrow("Length: enter a whole number from 1 to 1,024.");
	});
});
