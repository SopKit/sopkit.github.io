import { describe, expect, it } from "bun:test";
import {
	ALPHABET_PRESETS,
	ENGLISH_ALPHABET,
	ENGLISH_FREQUENCY,
	caesar,
	countLetters,
	lettersOutside,
	parseAlphabet,
	parseShift,
	rankShifts,
	scoreShifts,
	wrapShift,
	type CipherAlphabet,
} from "@/lib/text/caesar";

function alphabetOf(letters: string): CipherAlphabet {
	const result = parseAlphabet(letters);
	if (!result.ok) throw new Error(result.error);
	return result.value;
}

const english = alphabetOf(ENGLISH_ALPHABET);

describe("caesar shift", () => {
	it("matches the published pangram example with a left shift of 3", () => {
		// Wikipedia, "Caesar cipher": shift 23, the same as 3 to the left.
		const plain = "THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG";
		const cipher = "QEB NRFZH YOLTK CLU GRJMP LSBO QEB IXWV ALD";
		expect(caesar(plain, { shift: 23, direction: "encode", alphabet: english })).toBe(cipher);
		expect(caesar(plain, { shift: -3, direction: "encode", alphabet: english })).toBe(cipher);
		expect(caesar(cipher, { shift: 23, direction: "decode", alphabet: english })).toBe(plain);
	});

	it("substitutes D for A at shift 3, as Suetonius describes", () => {
		expect(caesar("A", { shift: 3, direction: "encode", alphabet: english })).toBe("D");
		expect(caesar("xyz", { shift: 3, direction: "encode", alphabet: english })).toBe("abc");
	});

	it("agrees with ROT13 at shift 13, in both directions", () => {
		const cipher = "Gb trg gb gur bgure fvqr!";
		expect(caesar("To get to the other side!", { shift: 13, direction: "encode", alphabet: english })).toBe(cipher);
		expect(caesar(cipher, { shift: 13, direction: "encode", alphabet: english })).toBe("To get to the other side!");
	});

	it("wraps negative and very large shifts", () => {
		expect(wrapShift(-3, 26)).toBe(23);
		expect(wrapShift(29, 26)).toBe(3);
		expect(wrapShift(-26, 26)).toBe(0);
		expect(caesar("abc", { shift: 26_000_003, direction: "encode", alphabet: english })).toBe("def");
	});

	it("keeps case and other characters, or removes and groups them", () => {
		const options = { shift: 3, direction: "encode", alphabet: english } as const;
		expect(caesar("Hello, World 42é", options)).toBe("Khoor, Zruog 42é");
		expect(caesar("Hello, World 42é", { ...options, others: "strip" })).toBe("KhoorZruog");
		expect(caesar("Hello, big World", { ...options, others: "groups" })).toBe("Khoor eljZr uog");
	});

	it("shifts digits on their own ring of ten", () => {
		const options = { shift: 13, alphabet: english, shiftDigits: true } as const;
		expect(caesar("Room 907", { ...options, direction: "encode" })).toBe("Ebbz 230");
		expect(caesar("Ebbz 230", { ...options, direction: "decode" })).toBe("Room 907");
	});

	it("round-trips every shift for every preset alphabet", () => {
		for (const preset of ALPHABET_PRESETS) {
			const alphabet = alphabetOf(preset.letters);
			const text = `${preset.letters} ${preset.letters.toLowerCase()} 123`;
			for (let shift = 0; shift < alphabet.letters.length; shift++) {
				const hidden = caesar(text, { shift, direction: "encode", alphabet, shiftDigits: true });
				expect(caesar(hidden, { shift, direction: "decode", alphabet, shiftDigits: true })).toBe(text);
			}
		}
	});
});

describe("alphabets", () => {
	it("has the letter counts named in the menu", () => {
		for (const preset of ALPHABET_PRESETS) {
			expect(preset.label).toContain(`(${alphabetOf(preset.letters).letters.length})`);
		}
	});

	it("accepts letters and digits in one ring", () => {
		const hex = alphabetOf("0123456789abcdef");
		expect(hex.hasDigits).toBe(true);
		expect(caesar("9F", { shift: 1, direction: "encode", alphabet: hex, shiftDigits: true })).toBe("A0");
	});

	it("treats capitals separately only when both cases are listed", () => {
		const both = alphabetOf("ABab");
		expect(both.caseSensitive).toBe(true);
		expect(caesar("Bb", { shift: 1, direction: "encode", alphabet: both })).toBe("aA");
	});

	it("pairs the Turkish dotted and dotless i correctly", () => {
		const turkish = alphabetOf("HIİJ");
		expect(caesar("hıi", { shift: 1, direction: "encode", alphabet: turkish })).toBe("ıij");
	});

	it("rejects repeats, single letters and oversized alphabets", () => {
		expect(parseAlphabet("ABCA").ok).toBe(false);
		expect(parseAlphabet(" A ").ok).toBe(false);
		expect(parseAlphabet(Array.from({ length: 65 }, (_, i) => String.fromCodePoint(0x4e00 + i)).join("")).ok).toBe(false);
	});

	it("names letters it cannot shift", () => {
		expect(lettersOutside("Crème brûlée, 5!", english)).toEqual(["è", "û", "é"]);
	});
});

describe("shift input", () => {
	it("reads whole numbers and refuses the rest", () => {
		expect(parseShift(" -3 ")).toEqual({ ok: true, value: -3 });
		expect(parseShift("−3")).toEqual({ ok: true, value: -3 });
		for (const bad of ["", "2.5", "abc", "1e3", "99999999999999999999"]) expect(parseShift(bad).ok).toBe(false);
	});
});

describe("ranking without the key", () => {
	it("uses a frequency table that covers A to Z and adds up to 100%", () => {
		expect(Object.keys(ENGLISH_FREQUENCY).join("")).toBe(ENGLISH_ALPHABET);
		const sum = Object.values(ENGLISH_FREQUENCY).reduce((a, b) => a + b, 0);
		expect(Math.abs(sum - 100)).toBeLessThan(0.05);
	});

	it("computes Pearson's chi-squared for a case worked by hand", () => {
		// "E" alone, shift 0: E contributes (1 - 0.12702)^2 / 0.12702 and the
		// other letters contribute their expected counts, 1 - 0.12702 in all
		// (the published table sums to 99.999%).
		const scores = scoreShifts(countLetters("E", english), english);
		const others = Object.entries(ENGLISH_FREQUENCY).reduce((sum, [letter, f]) => (letter === "E" ? sum : sum + f / 100), 0);
		expect(scores?.[0].chiSquared).toBeCloseTo(0.87298 ** 2 / 0.12702 + others, 6);
	});

	it("puts the true shift first for a sentence of prose, at every shift", () => {
		const plain = "It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness";
		for (let shift = 1; shift < 26; shift++) {
			const cipher = caesar(plain, { shift, direction: "encode", alphabet: english });
			const scores = scoreShifts(countLetters(cipher, english), english);
			const ranked = rankShifts(scores ?? []);
			expect(ranked).toHaveLength(25);
			expect(ranked[0].shift).toBe(shift);
		}
	});

	it("gives no ranking when there is nothing to compare with English", () => {
		expect(scoreShifts(countLetters("123 !", english), english)).toBeNull();
		const greek = alphabetOf("ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ");
		expect(scoreShifts(countLetters("ΚΑΛΗΜΕΡΑ", greek), greek)).toBeNull();
	});
});
