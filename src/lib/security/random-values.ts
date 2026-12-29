/**
 * Passphrases, PINs, random strings and keys for the shared tool form. Every
 * value comes from crypto.getRandomValues; the strength line is log2 of the
 * number of different results the settings allow.
 */
import { cryptoWords, randomBelow, type FillWords } from "@/lib/random/secure-int";
import { bitsOf, guessingTime } from "./passwords";

export interface NamedText {
	name: string;
	text: string;
}

function wholeNumber(value: unknown, min: number, max: number, what: string): number {
	const number = String(value ?? "").trim() === "" ? Number.NaN : Number(value);
	if (!Number.isInteger(number) || number < min || number > max) {
		throw new Error(`${what}: enter a whole number from ${min.toLocaleString("en-US")} to ${max.toLocaleString("en-US")}.`);
	}
	return number;
}

const round1 = (value: number) => (Math.floor(value * 10) / 10).toLocaleString("en-US");

/* Passphrases */

export const SEPARATORS: Record<string, string> = {
	"Hyphen (-)": "-",
	Space: " ",
	"Dot (.)": ".",
	"Underscore (_)": "_",
	None: "",
};

export interface PassphraseOptions {
	count: number;
	separator: string;
	capitals?: boolean;
	digit?: boolean;
}

export function makePassphrase(words: readonly string[], options: PassphraseOptions, fill: FillWords = cryptoWords): string {
	const picked = Array.from({ length: options.count }, () => words[randomBelow(words.length, fill)]);
	const shown = options.capitals ? picked.map((word) => word[0].toUpperCase() + word.slice(1)) : picked;
	return shown.join(options.separator) + (options.digit ? String(randomBelow(10, fill)) : "");
}

export function passphraseBits(listSize: number, count: number, digit = false): number {
	return count * Math.log2(listSize) + (digit ? Math.log2(10) : 0);
}

export function passphraseResult(words: readonly string[], values: Record<string, unknown>): NamedText[] {
	const count = wholeNumber(values.count, 3, 20, "Words");
	const separator = SEPARATORS[String(values.separator)] ?? "-";
	const digit = Boolean(values.digit);
	const bits = passphraseBits(words.length, count, digit);
	return [
		{ name: "Passphrase", text: makePassphrase(words, { count, separator, capitals: Boolean(values.capitals), digit }) },
		{
			name: "Strength",
			text: `${round1(bits)} bits: ${count} words from a list of ${words.length.toLocaleString("en-US")}${digit ? " and one digit" : ""}.\nAt 10 billion guesses a second it takes ${guessingTime(bits)} on average to find it.`,
		},
	];
}

/* PINs */

/**
 * PINs people pick themselves and thieves try first: one digit repeated, runs
 * up or down (also across 9 and 0), a block of up to three digits repeated,
 * and for four digits the years 1900 to 2099 and the middle column 2580.
 */
export function easyPins(digits: number): Set<string> {
	const easy = new Set<string>();
	for (let start = 0; start < 10; start++) {
		let up = "";
		let down = "";
		for (let i = 0; i < digits; i++) {
			up += (start + i) % 10;
			down += (start + 10 * digits - i) % 10;
		}
		easy.add(up).add(down);
	}
	for (let block = 1; block <= 3 && block < digits; block++) {
		if (digits % block !== 0) continue;
		for (let value = 0; value < 10 ** block; value++) {
			easy.add(String(value).padStart(block, "0").repeat(digits / block));
		}
	}
	if (digits === 4) {
		for (let year = 1900; year < 2100; year++) easy.add(String(year));
		easy.add("2580").add("0852");
	}
	return easy;
}

export function makePin(digits: number, skip: ReadonlySet<string> = new Set(), fill: FillWords = cryptoWords): string {
	for (;;) {
		let pin = "";
		for (let i = 0; i < digits; i++) pin += randomBelow(10, fill);
		if (!skip.has(pin)) return pin;
	}
}

export function pinResult(values: Record<string, unknown>): NamedText[] {
	const digits = wholeNumber(values.digits, 3, 32, "Digits");
	const count = wholeNumber(values.count, 1, 500, "How many");
	const skip = values.skipEasy ? easyPins(digits) : new Set<string>();
	const possible = BigInt(10) ** BigInt(digits) - BigInt(skip.size);
	const amount = possible.toLocaleString("en-US");
	const tries = digits <= 12 ? `\nThree tries before a lock-out find it with a chance of 3 in ${amount}.` : "";
	return [
		{ name: count === 1 ? "PIN" : `${count} PINs`, text: Array.from({ length: count }, () => makePin(digits, skip)).join("\n") },
		{
			name: "Strength",
			text: `${amount} possible PINs (${round1(bitsOf(possible))} bits)${skip.size ? `, after leaving out ${skip.size.toLocaleString("en-US")} easy ones` : ""}.${tries}`,
		},
	];
}

/* Random strings */

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const DIGITS = "0123456789";
const SYMBOLS = "!@#$%^&*()-_+=";

export const ALPHABETS: Record<string, string> = {
	"Letters and digits": UPPER + LOWER + DIGITS,
	"Letters, digits and symbols": UPPER + LOWER + DIGITS + SYMBOLS,
	"Lowercase letters and digits": LOWER + DIGITS,
	"Capital letters and digits": UPPER + DIGITS,
	"Letters only": UPPER + LOWER,
	"Digits only": DIGITS,
};

export function makeString(alphabet: readonly string[], length: number, fill: FillWords = cryptoWords): string {
	let result = "";
	for (let i = 0; i < length; i++) result += alphabet[randomBelow(alphabet.length, fill)];
	return result;
}

export function randomStringResult(values: Record<string, unknown>): NamedText[] {
	const length = wholeNumber(values.length, 1, 4096, "Length");
	const count = wholeNumber(values.count, 1, 500, "How many");
	// Characters the visitor typed win over the list.
	const typed = Array.from(String(values.custom ?? ""));
	const isCustom = typed.length > 0;
	const alphabet = Array.from(new Set(isCustom ? typed : ALPHABETS[String(values.set)] ?? ALPHABETS["Letters and digits"]));
	if (alphabet.length < 2) throw new Error("Your own characters: type at least two different ones, or leave the field empty.");
	const bits = length * Math.log2(alphabet.length);
	const repeats = isCustom && typed.length > alphabet.length ? " A character you typed twice counts once." : "";
	return [
		{
			name: count === 1 ? "Random string" : `${count} random strings`,
			text: Array.from({ length: count }, () => makeString(alphabet, length)).join("\n"),
		},
		{
			name: "Strength",
			text: `${round1(bits)} bits each: ${length.toLocaleString("en-US")} characters, each one of ${alphabet.length}.${repeats}`,
		},
	];
}

/* Bytes */

const toHex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
const toBase64 = (bytes: Uint8Array) => btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));

export function randomBytes(size: number): Uint8Array<ArrayBuffer> {
	return globalThis.crypto.getRandomValues(new Uint8Array(size));
}

/** The same bytes in the three spellings that configuration files ask for. */
export function keyTexts(bytes: Uint8Array): { hex: string; base64: string; base64url: string } {
	const base64 = toBase64(bytes);
	return { hex: toHex(bytes), base64, base64url: base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") };
}

export function secretKeyResult(values: Record<string, unknown>): NamedText[] {
	const size = wholeNumber(values.length, 1, 1024, "Random bytes");
	const { hex, base64, base64url } = keyTexts(randomBytes(size));
	return [
		{ name: `Hex, ${hex.length} characters`, text: hex },
		{ name: `Base64, ${base64.length} characters`, text: base64 },
		{ name: `Base64URL, ${base64url.length} characters`, text: base64url },
	];
}

export function randomHexResult(values: Record<string, unknown>): NamedText[] {
	const inBytes = values.unit !== "Hex digits";
	const amount = wholeNumber(values.length, 1, inBytes ? 1024 : 2048, "Length");
	const count = wholeNumber(values.count, 1, 500, "How many");
	const digits = inBytes ? amount * 2 : amount;
	const strings = Array.from({ length: count }, () => {
		// An odd number of digits uses half of the last byte; the other half is dropped.
		const hex = toHex(randomBytes(Math.ceil(digits / 2))).slice(0, digits);
		return (values.prefix ? "0x" : "") + (values.upper ? hex.toUpperCase() : hex);
	});
	return [
		{ name: count === 1 ? "Random hex" : `${count} random hex strings`, text: strings.join("\n") },
		{ name: "Size", text: `${digits.toLocaleString("en-US")} hex digits = ${(digits * 4).toLocaleString("en-US")} bits${digits % 2 ? "" : ` = ${digits / 2} bytes`} each.` },
	];
}
