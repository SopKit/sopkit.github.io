/** Roman numerals from 1 to 3,999,999; a bar over a letter multiplies it by 1,000. */

const PAIRS: [number, string][] = [
	[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
	[50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
];
const LETTERS: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
const BAR = "\u0305";
export const ROMAN_MAX = 3_999_999;

function basic(value: number): string {
	let rest = value;
	let out = "";
	for (const [weight, glyph] of PAIRS) {
		while (rest >= weight) {
			out += glyph;
			rest -= weight;
		}
	}
	return out;
}

const barred = (text: string) => Array.from(text, (letter) => letter + BAR).join("");

export function toRoman(value: number): string {
	if (!Number.isInteger(value) || value < 1 || value > ROMAN_MAX) throw new Error(`Enter a whole number from 1 to ${ROMAN_MAX.toLocaleString("en-US")}.`);
	// Up to 3,999 M can be repeated, so the bar is only needed above that.
	if (value < 4000) return basic(value);
	return barred(basic(Math.floor(value / 1000))) + basic(value % 1000);
}

/** The parts a numeral is built from: 2026 is 2000 MM, 20 XX, 6 VI. */
export function romanParts(value: number): { amount: number; numeral: string }[] {
	const digits = String(value);
	return Array.from(digits, (digit, i) => Number(digit) * 10 ** (digits.length - 1 - i))
		.filter(Boolean)
		.map((amount) => ({ amount, numeral: amount >= 4000 ? barred(basic(amount / 1000)) : basic(amount) }));
}

export interface RomanReading {
	value: number;
	/** The standard way to write the value. */
	standard: string;
	isStandard: boolean;
}

export function fromRoman(raw: string): RomanReading {
	// NFKC turns the single-character numerals (Ⅻ) into letters. Bars are kept as a combining mark.
	const text = raw.normalize("NFKC").toUpperCase().replace(/[\s·.\u0304]/g, (c) => (c === "\u0304" ? BAR : ""));
	const marks = Array.from(text.matchAll(/([A-Z])(\u0305?)/g));
	if (!marks.length || marks.map((m) => m[0]).join("") !== text) throw new Error("Use only the letters I, V, X, L, C, D and M.");
	const values = marks.map(([, letter, bar]) => {
		if (!(letter in LETTERS)) throw new Error(`${letter} is not a Roman numeral. The letters are I, V, X, L, C, D and M.`);
		return LETTERS[letter] * (bar ? 1000 : 1);
	});
	if (values.length > 60) throw new Error("That numeral is too long to be right. Check for repeated letters.");
	const value = values.reduce((total, v, i) => total + (v < (values[i + 1] ?? 0) ? -v : v), 0);
	if (value < 1 || value > ROMAN_MAX) throw new Error("These letters do not add up to a Roman numeral that can be read.");
	const standard = toRoman(value);
	return { value, standard, isStandard: standard === text };
}

export const DATE_ORDERS = ["Day, month, year", "Month, day, year", "Year, month, day"] as const;
export type DateOrder = (typeof DATE_ORDERS)[number];

/** iso is yyyy-mm-dd, as given by a date input. */
export function romanDate(iso: string, order: DateOrder, separator: string): string {
	const match = /^(\d{4,6})-(\d{2})-(\d{2})$/.exec(iso);
	if (!match || Number(match[1]) < 1) throw new Error("Pick a full date with a day, a month and a year.");
	const [year, month, day] = match.slice(1).map((part) => toRoman(Number(part)));
	const parts = order === "Day, month, year" ? [day, month, year] : order === "Month, day, year" ? [month, day, year] : [year, month, day];
	return parts.join(separator);
}
