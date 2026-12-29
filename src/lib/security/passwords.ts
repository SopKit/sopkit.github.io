/**
 * Random passwords and the exact number of different ones the settings allow.
 * Pure apart from the default random source; tested in
 * tests/unit/password-generator.test.ts.
 */
import { cryptoWords, randomBelow, type FillWords } from "@/lib/random/secure-int";

export const CHARACTER_SETS = {
	upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
	lower: "abcdefghijklmnopqrstuvwxyz",
	digits: "0123456789",
	symbols: "!@#$%^&*()_+-=[]{}|;:,.<>?",
} as const;

export type CharacterSet = keyof typeof CHARACTER_SETS;

/** Characters that are easy to mix up when a password is read from paper or a screen. */
export const LOOKALIKES = "Il1|O0o";

export const MIN_LENGTH = 4;
export const MAX_LENGTH = 128;

export function characterSets(chosen: readonly CharacterSet[], skipLookalikes = false): string[] {
	return chosen.map((name) =>
		Array.from(CHARACTER_SETS[name])
			.filter((char) => !skipLookalikes || !LOOKALIKES.includes(char))
			.join(""),
	);
}

/**
 * Draws whole passwords until one holds a character from every set. Redrawing
 * the whole password, rather than patching a character in, keeps every allowed
 * password equally likely.
 */
export function generatePassword(sets: readonly string[], length: number, fill: FillWords = cryptoWords): string {
	if (sets.length === 0) throw new Error("Choose at least one type of character.");
	if (!Number.isInteger(length) || length < sets.length || length < 1) {
		throw new Error(`Use at least ${Math.max(1, sets.length)} characters, one for each type.`);
	}
	const pool = sets.join("");
	for (;;) {
		let password = "";
		for (let i = 0; i < length; i++) password += pool[randomBelow(pool.length, fill)];
		if (sets.every((set) => Array.from(password).some((char) => set.includes(char)))) return password;
	}
}

/**
 * How many passwords of this length hold at least one character from every set:
 * all strings over the pool, minus those that miss a set, plus those that were
 * subtracted twice, and so on (inclusion and exclusion).
 */
export function countPasswords(setSizes: readonly number[], length: number): bigint {
	const total = setSizes.reduce((sum, size) => sum + size, 0);
	let count = BigInt(0);
	for (let missing = 0; missing < 1 << setSizes.length; missing++) {
		let size = total;
		let sign = BigInt(1);
		setSizes.forEach((setSize, index) => {
			if (missing & (1 << index)) {
				size -= setSize;
				sign = -sign;
			}
		});
		count += sign * BigInt(size) ** BigInt(length);
	}
	return count;
}

/** log2 of a whole number that may be far too large for a normal number. */
export function bitsOf(count: bigint): number {
	if (count <= BigInt(0)) return 0;
	const digits = count.toString(2);
	const head = digits.slice(0, 53);
	return Math.log2(Number.parseInt(head, 2)) + (digits.length - head.length);
}

const UNITS: [string, number][] = [
	["second", 1],
	["minute", 60],
	["hour", 3600],
	["day", 86_400],
	["year", 31_557_600],
];

/** "3 hours", "12 years", "2 × 10^12 years". Rounded down to one or two digits, because it is an estimate. */
export function describeSeconds(seconds: number): string {
	if (!(seconds >= 1)) return "less than a second";
	const [unit, size] = [...UNITS].reverse().find(([, length]) => seconds >= length) ?? UNITS[0];
	const amount = seconds / size;
	if (amount >= 1e6) {
		const power = Math.floor(Math.log10(amount));
		return `about ${Math.floor(amount / 10 ** power)} × 10^${power} ${unit}s`;
	}
	const rounded = amount >= 100 ? Number(amount.toPrecision(2)) : Math.floor(amount);
	return `about ${rounded.toLocaleString("en-US")} ${unit}${rounded === 1 ? "" : "s"}`;
}

/** A guessing rate for a fast, unsalted hash on several graphics cards. */
export const FAST_GUESSES_PER_SECOND = 1e10;

/** Average time to find one of 2^bits equally likely values: half of them have to be tried. */
export function guessingTime(bits: number, perSecond = FAST_GUESSES_PER_SECOND): string {
	const exponent = bits - 1 - Math.log2(perSecond);
	return exponent > 1000 ? "longer than any number worth printing" : describeSeconds(2 ** exponent);
}
