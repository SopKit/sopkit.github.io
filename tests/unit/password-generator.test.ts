import { describe, expect, test } from "bun:test";
import { bitsOf, CHARACTER_SETS, characterSets, countPasswords, describeSeconds, generatePassword, guessingTime, LOOKALIKES } from "@/lib/security/passwords";
import type { FillWords } from "@/lib/random/secure-int";

const ALL = characterSets(["upper", "lower", "digits", "symbols"]);

describe("passwords", () => {
	test("hold every chosen type and nothing else", () => {
		for (let i = 0; i < 300; i++) {
			const password = generatePassword(ALL, 4);
			expect(password).toHaveLength(4);
			for (const set of ALL) expect(Array.from(password).some((char) => set.includes(char))).toBe(true);
		}
		expect(generatePassword(characterSets(["digits"]), 128)).toMatch(/^\d{128}$/);
	});

	test("look-alikes can be left out", () => {
		const sets = characterSets(["upper", "lower", "digits", "symbols"], true);
		expect(sets.map((set) => set.length)).toEqual([24, 24, 8, 25]);
		for (const char of LOOKALIKES) expect(sets.join("")).not.toContain(char);
	});

	test("every character comes from the crypto source and is equally likely", () => {
		const digits = characterSets(["digits"]);
		const counts = new Array(10).fill(0);
		const rounds = 100_000;
		for (const char of Array.from({ length: rounds / 100 }, () => generatePassword(digits, 100)).join("")) counts[Number(char)]++;
		// Chi-square with 9 degrees of freedom stays below 45 except about once in a million runs.
		const chi = counts.reduce((sum, count) => sum + (count - rounds / 10) ** 2 / (rounds / 10), 0);
		expect(chi).toBeLessThan(45);

		let calls = 0;
		const zeros: FillWords = (words) => {
			calls++;
			words.fill(0);
		};
		expect(generatePassword(digits, 5, zeros)).toBe("00000");
		expect(calls).toBe(5);
	});

	test("impossible settings are refused", () => {
		expect(() => generatePassword([], 8)).toThrow("at least one type");
		expect(() => generatePassword(ALL, 3)).toThrow("at least 4");
	});
});

describe("number of possible passwords", () => {
	test("matches counting by hand", () => {
		// Two characters from {a, b} and {1}: a1, b1, 1a, 1b.
		expect(countPasswords([2, 1], 2)).toBe(BigInt(4));
		// Length 4 with one of each type: 4! orders of 26 x 26 x 10 x 26.
		expect(countPasswords([26, 26, 10, 26], 4)).toBe(BigInt(24 * 26 * 26 * 10 * 26));
		expect(countPasswords([10], 6)).toBe(BigInt(1_000_000));
	});

	test("matches counting every string", () => {
		const sets = ["ab", "12", "#"];
		const pool = sets.join("");
		let valid = 0;
		for (let n = 0; n < pool.length ** 5; n++) {
			const text = Array.from({ length: 5 }, (_, i) => pool[Math.floor(n / pool.length ** i) % pool.length]);
			if (sets.every((set) => text.some((char) => set.includes(char)))) valid++;
		}
		expect(countPasswords([2, 2, 1], 5)).toBe(BigInt(valid));
	});

	test("16 characters of all types give just over 103 bits", () => {
		const sizes = Object.values(CHARACTER_SETS).map((set) => set.length);
		expect(sizes).toEqual([26, 26, 10, 26]);
		const bits = bitsOf(countPasswords(sizes, 16));
		// All strings: 16 x log2(88) = 103.35. Asking for every type removes about one in six.
		expect(bits).toBeLessThan(103.35);
		expect(bits).toBeGreaterThan(103);
		expect(bitsOf(BigInt(2) ** BigInt(500))).toBe(500);
	});
});

describe("times", () => {
	test("are written in one unit", () => {
		expect(describeSeconds(0.2)).toBe("less than a second");
		expect(describeSeconds(1)).toBe("about 1 second");
		expect(describeSeconds(7300)).toBe("about 2 hours");
		expect(describeSeconds(31_557_600 * 2.5e9)).toBe("about 2 × 10^9 years");
		// Half of 2^41 at 2^10 a second is 2^30 seconds, 34 years.
		expect(guessingTime(41, 1024)).toBe("about 34 years");
	});
});
