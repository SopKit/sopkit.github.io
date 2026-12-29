import { describe, expect, test } from "bun:test";
import { commonPasswordRank, fnv1a } from "@/lib/security/common-passwords";
import { EFF_WORDS } from "@/lib/security/eff-wordlist";
import { checkPassword } from "@/lib/security/password-strength";

const words = new Set(EFF_WORDS);
const check = (password: string) => checkPassword(password, words);

describe("common passwords", () => {
	test("keep their rank and ignore case", () => {
		// Published test value for FNV-1a, 32 bit.
		expect(fnv1a("foobar")).toBe(0xbf9cf968);
		expect(commonPasswordRank("password")).toBe(1);
		expect(commonPasswordRank("123456")).toBe(2);
		expect(commonPasswordRank("QWERTY")).toBe(5);
		expect(commonPasswordRank("v7#Kq2!mZx9$")).toBe(0);
	});
});

describe("estimates", () => {
	test("dressed-up common passwords stay weak", () => {
		for (const password of ["password", "Password1!", "qwerty123", "drowssap", "1234567890", "aaaaaaaaaaaaaaaa", "abcabcabcabc", "qazwsxedcrfv"]) {
			expect(check(password).score).toBeLessThanOrEqual(1);
		}
		// The checker used to call this one "Very Strong, 100/100".
		expect(check("P@ssw0rd2024!").score).toBeLessThanOrEqual(2);
	});

	test("a word costs the size of its list, a random character ten guesses", () => {
		// "abdominal" is not a common password: 7,776 guesses.
		expect(commonPasswordRank("abdominal")).toBe(0);
		expect(check("abdominal").log10).toBeCloseTo(Math.log10(7776 + 1), 3);
		expect(check("v7#Kq2!mZx9$Lp4w").log10).toBeCloseTo(16, 5);
	});

	test("long random text and several random words are strong", () => {
		expect(check("v7#Kq2!mZx9$Lp4w").verdict).toBe("Strong");
		expect(check("abdominal-zoom-tiptop-unwired-casually").score).toBe(4);
	});

	test("names the parts that are easy to guess", () => {
		const { patterns, advice } = check("zk7Rq1998");
		expect(patterns.some((part) => part.kind === "year" && part.note === "Characters 6 to 9 look like a year.")).toBe(true);
		expect(advice).toContain("Leave out years and dates.");
		expect(check("password").patterns[0].note).toBe("Characters 1 to 8 are one of the 10,000 most common passwords.");
	});

	test("does not repeat the password in its answer", () => {
		expect(JSON.stringify(check("password2024"))).not.toContain("password2024");
	});

	test("long and strange input is handled quickly", () => {
		const start = performance.now();
		expect(check("k3J9x-Qw8Rt2-Zp7Lm4-Vb6Nc1-".repeat(20)).isCut).toBe(true);
		expect(check("कमल 🙂 نص").score).toBeGreaterThan(1);
		expect(performance.now() - start).toBeLessThan(500);
	});
});
