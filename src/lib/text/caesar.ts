/**
 * Caesar (shift) cipher over any alphabet, plus the letter counting and
 * chi-squared scoring used to rank shifts when the key is unknown.
 *
 * Pure functions only; the UI lives in
 * src/components/tools/text/CaesarCipher.tsx.
 */

export type CaesarDirection = "encode" | "decode";
/** What happens to characters that are not shifted. */
export type OtherCharacters = "keep" | "strip" | "groups";

export const ENGLISH_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const MIN_ALPHABET = 2;
export const MAX_ALPHABET = 64;

export const ALPHABET_PRESETS: readonly { id: string; label: string; letters: string }[] = [
	{ id: "english", label: "English A to Z (26)", letters: ENGLISH_ALPHABET },
	{ id: "latin23", label: "Latin without J, U, W (23)", letters: "ABCDEFGHIKLMNOPQRSTVXYZ" },
	{ id: "spanish", label: "Spanish with Ñ (27)", letters: "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ" },
	{ id: "greek", label: "Greek (24)", letters: "ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ" },
	{ id: "russian", label: "Russian (33)", letters: "АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ" },
];

/**
 * Relative frequency (%) of each letter in English text, A to Z.
 * Robert Edward Lewand, Cryptological Mathematics (Mathematical Association of
 * America, 2000), table on pp. 36-37.
 */
export const ENGLISH_FREQUENCY: Readonly<Record<string, number>> = {
	A: 8.167, B: 1.492, C: 2.782, D: 4.253, E: 12.702, F: 2.228, G: 2.015,
	H: 6.094, I: 6.966, J: 0.153, K: 0.772, L: 4.025, M: 2.406, N: 6.749,
	O: 7.507, P: 1.929, Q: 0.095, R: 5.987, S: 6.327, T: 9.056, U: 2.758,
	V: 0.978, W: 2.36, X: 0.15, Y: 1.974, Z: 0.074,
};

export type ParseResult<T> = { ok: true; value: T } | { ok: false; error: string };

/** Reads a whole-number shift; negative and very large values are fine. */
export function parseShift(raw: string): ParseResult<number> {
	const text = raw.trim().replace(/^[−–]/, "-");
	if (text === "") return { ok: false, error: "Enter a shift, for example 3." };
	if (!/^[+-]?\d+$/.test(text)) return { ok: false, error: "The shift must be a whole number, such as 3 or -3." };
	const value = Number(text);
	if (!Number.isSafeInteger(value)) return { ok: false, error: "That shift is too long to read exactly. Use fewer digits." };
	return { ok: true, value };
}

/** Brings any shift into 0 … length - 1, so -3 becomes 23 for 26 letters. */
export function wrapShift(shift: number, length: number): number {
	return ((shift % length) + length) % length;
}

export interface CipherAlphabet {
	/** Capital (or caseless) form of each letter, in order. */
	readonly letters: readonly string[];
	readonly lower: readonly string[];
	readonly index: ReadonlyMap<string, { position: number; isLower: boolean }>;
	/** True when "A" and "a" were both listed, so they shift separately. */
	readonly caseSensitive: boolean;
	readonly hasDigits: boolean;
	/** True when the letters are exactly A to Z, in any order. */
	readonly isEnglish: boolean;
}

/** Case mapping that never turns one character into two (ß stays ß). */
function singleCase(char: string, to: "upper" | "lower", locale: string): string {
	const mapped = to === "upper" ? char.toLocaleUpperCase(locale) : char.toLocaleLowerCase(locale);
	return [...mapped].length === 1 ? mapped : char;
}

export function parseAlphabet(raw: string): ParseResult<CipherAlphabet> {
	const typed = [...raw.normalize("NFC").replace(/\s+/gu, "")];
	if (typed.length < MIN_ALPHABET) return { ok: false, error: "Type at least two different characters for the alphabet." };
	if (typed.length > MAX_ALPHABET) return { ok: false, error: `Use at most ${MAX_ALPHABET} characters in the alphabet.` };
	const seen = new Set<string>();
	for (const char of typed) {
		if (seen.has(char)) return { ok: false, error: `“${char}” appears twice in the alphabet. Each character can be used once.` };
		seen.add(char);
	}
	// Turkish and Azeri pair ı with I and i with İ.
	const locale = seen.has("İ") || seen.has("ı") ? "tr" : "en";
	const folded = typed.map((char) => singleCase(char, "upper", locale));
	const caseSensitive = new Set(folded).size !== typed.length;
	const letters = caseSensitive ? typed : folded;
	const lower = caseSensitive ? typed : folded.map((char) => singleCase(char, "lower", locale));
	const index = new Map<string, { position: number; isLower: boolean }>();
	letters.forEach((char, position) => {
		index.set(char, { position, isLower: false });
		if (lower[position] !== char) index.set(lower[position], { position, isLower: true });
	});
	return {
		ok: true,
		value: {
			letters,
			lower,
			index,
			caseSensitive,
			hasDigits: letters.some((char) => char >= "0" && char <= "9"),
			isEnglish: letters.length === 26 && [...ENGLISH_ALPHABET].every((char) => letters.includes(char)),
		},
	};
}

export interface CaesarOptions {
	shift: number;
	direction: CaesarDirection;
	alphabet: CipherAlphabet;
	/** Shift 0-9 on their own ring of ten. Ignored if the alphabet has digits. */
	shiftDigits?: boolean;
	others?: OtherCharacters;
}

export function caesar(text: string, { shift, direction, alphabet, shiftDigits = false, others = "keep" }: CaesarOptions): string {
	const size = alphabet.letters.length;
	const signed = direction === "encode" ? shift : -shift;
	const letterStep = wrapShift(signed, size);
	const digitStep = wrapShift(signed, 10);
	const useDigitRing = shiftDigits && !alphabet.hasDigits;
	const out: string[] = [];
	for (const char of text) {
		const entry = alphabet.index.get(char);
		if (entry) {
			const to = (entry.position + letterStep) % size;
			out.push(entry.isLower ? alphabet.lower[to] : alphabet.letters[to]);
		} else if (useDigitRing && char >= "0" && char <= "9") {
			out.push(String((Number(char) + digitStep) % 10));
		} else if (others === "keep") {
			out.push(char);
		}
	}
	if (others !== "groups") return out.join("");
	const groups: string[] = [];
	for (let i = 0; i < out.length; i += 5) groups.push(out.slice(i, i + 5).join(""));
	return groups.join(" ");
}

/** Distinct letters in the text that the alphabet cannot shift, such as é. */
export function lettersOutside(text: string, alphabet: CipherAlphabet, limit = 8): string[] {
	const found = new Set<string>();
	for (const char of text) {
		if (!alphabet.index.has(char) && /\p{L}/u.test(char)) {
			found.add(char);
			if (found.size >= limit) break;
		}
	}
	return [...found];
}

export interface LetterCounts {
	/** One count per alphabet position. */
	counts: number[];
	total: number;
}

export function countLetters(text: string, alphabet: CipherAlphabet): LetterCounts {
	const counts = new Array<number>(alphabet.letters.length).fill(0);
	let total = 0;
	for (const char of text) {
		const entry = alphabet.index.get(char);
		if (entry) {
			counts[entry.position] += 1;
			total += 1;
		}
	}
	return { counts, total };
}

export interface ShiftScore {
	shift: number;
	/** Pearson's chi-squared against English; lower means more like English. */
	chiSquared: number;
}

/**
 * Scores every shift, including 0 (the text as it stands), by undoing it and
 * comparing the letter counts with English. Returns null when the comparison
 * means nothing: no letters, or an alphabet other than A to Z.
 */
export function scoreShifts({ counts, total }: LetterCounts, alphabet: CipherAlphabet): ShiftScore[] | null {
	if (!alphabet.isEnglish || total === 0) return null;
	const size = alphabet.letters.length;
	return Array.from({ length: size }, (_, shift) => {
		let chiSquared = 0;
		for (let position = 0; position < size; position++) {
			const plainLetter = alphabet.letters[wrapShift(position - shift, size)];
			const expected = (ENGLISH_FREQUENCY[plainLetter] / 100) * total;
			chiSquared += (counts[position] - expected) ** 2 / expected;
		}
		return { shift, chiSquared };
	});
}

/** Real shifts (1 and up), most English-like first; ties keep the smaller shift. */
export function rankShifts(scores: readonly ShiftScore[]): ShiftScore[] {
	return scores.filter((row) => row.shift !== 0).sort((a, b) => a.chiSquared - b.chiSquared || a.shift - b.shift);
}
