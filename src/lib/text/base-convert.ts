/**
 * Conversions between text, bytes and whole numbers in base 2, 8, 10 and 16.
 * Text goes through UTF-8, the way files and web pages store it. Numbers use
 * BigInt, so a 64-bit address keeps every digit.
 */
import { type ByteBase, bytesToText, formatByte, parseBytes, textToBase } from "../dev/text-bytes";

export type Separator = "space" | "none" | "comma" | "newline";
/** Decimal codes can mean two things: é is 233 as a Unicode code point and 195 169 as UTF-8 bytes. */
export type DecimalCodes = "code-points" | "bytes";

export interface Converted {
	output: string;
	/** Something the visitor should know about a result that is still shown. */
	note?: string;
}

const JOIN: Record<Separator, string> = { space: " ", none: "", comma: ", ", newline: "\n" };
const NAMES: Record<ByteBase, string> = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" };
const DIGITS: Record<ByteBase, RegExp> = { 2: /[^01]/, 8: /[^0-7]/, 10: /\D/, 16: /[^0-9a-f]/i };
const RANGE: Record<ByteBase, string> = { 2: "0 and 1", 8: "0 to 7", 10: "0 to 9", 16: "0 to 9 and A to F" };
const PREFIX: Record<ByteBase, RegExp> = { 2: /^0b/i, 8: /^0o/i, 10: /^$/, 16: /^(?:0x|#)/i };
const LITERAL: Record<ByteBase, string> = { 2: "0b", 8: "0o", 10: "", 16: "0x" };

const tokensOf = (input: string) => input.trim().split(/[\s,;]+/).filter(Boolean);

/** One group of digits without its prefix. `negative` only for whole numbers. */
function readToken(token: string, base: ByteBase): { digits: string; negative: boolean } {
	const negative = /^[-−]/.test(token);
	const digits = token.replace(/^[-−+]/, "").replace(PREFIX[base], "").replace(/(?<=.)_(?=.)/g, "");
	const wrong = DIGITS[base].exec(digits)?.[0];
	if (wrong === "." && base === 10) throw new Error(`“${token}” is not a whole number. This page converts integers only.`);
	if (!digits || wrong) throw new Error(`“${token.slice(0, 40)}” is not a ${NAMES[base]} number. Use only the digits ${RANGE[base]}.`);
	return { digits, negative };
}

export function convertNumber(token: string, from: ByteBase, to: ByteBase): string {
	const { digits, negative } = readToken(token, from);
	const value = BigInt(LITERAL[from] + digits);
	return (negative && value !== 0n ? "-" : "") + value.toString(to).toUpperCase();
}

/** Two hex digits are one byte, so the bits come out in groups of eight. An odd digit gets a zero in front. */
function hexToBits(token: string): string[] {
	const { digits, negative } = readToken(token, 16);
	if (negative) throw new Error("Enter the hex digits without a minus sign.");
	const even = digits.length % 2 ? `0${digits}` : digits;
	return (even.match(/../g) ?? []).map((pair) => formatByte(Number.parseInt(pair, 16), 2));
}

/** Four bits are one hex digit, so 00001111 stays 0F. */
function bitsToHex(token: string): string {
	const { digits, negative } = readToken(token, 2);
	return (negative ? "-" : "") + BigInt(`0b${digits}`).toString(16).toUpperCase().padStart(Math.ceil(digits.length / 4), "0");
}

export function convertNumbers(input: string, from: ByteBase, to: ByteBase, separator: Separator): Converted {
	const tokens = tokensOf(input);
	const parts = from === 16 && to === 2 ? tokens.flatMap(hexToBits) : tokens.map((token) => (from === 2 && to === 16 ? bitsToHex(token) : convertNumber(token, from, to)));
	return { output: parts.join(JOIN[separator]) };
}

export function encodeText(text: string, to: ByteBase, separator: Separator, codes: DecimalCodes = "bytes"): Converted {
	if (to === 10 && codes === "code-points") return { output: Array.from(text, (char) => String(char.codePointAt(0))).join(JOIN[separator]) };
	return { output: textToBase(text, to, separator) };
}

function codePointsToText(input: string): string {
	return tokensOf(input)
		.map((token) => {
			const { digits, negative } = readToken(token, 10);
			const code = Number(digits);
			if (negative || code > 0x10ffff) throw new Error(`“${token}” is not a character code. Unicode stops at 1114111.`);
			if (code >= 0xd800 && code <= 0xdfff) throw new Error(`${code} is half of a surrogate pair, not a character of its own.`);
			return String.fromCodePoint(code);
		})
		.join("");
}

const INVALID_UTF8 = "Some of these bytes are not valid UTF-8. They are shown as �, so the text may come from an older encoding, or a digit is missing.";

export function decodeText(input: string, from: ByteBase, codes: DecimalCodes = "bytes"): Converted {
	if (from === 10 && codes === "code-points") return { output: codePointsToText(input) };
	const { text, exact } = bytesToText(parseBytes(input, from));
	return exact ? { output: text } : { output: text, note: INVALID_UTF8 };
}
