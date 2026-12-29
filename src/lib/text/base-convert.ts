/**
 * Conversions between text, bytes and whole numbers in base 2, 8, 10 and 16.
 * Text goes through UTF-8, the way files and web pages store it. Numbers use
 * BigInt, so a 64-bit address keeps every digit.
 */
import { type ByteBase, bytesToText, formatByte, parseBytes, textToBase } from "../dev/text-bytes";

export type Separator = "space" | "none" | "comma" | "newline";
/** Decimal codes can mean two things: é is 233 as a Unicode code point and 195 169 as UTF-8 bytes. */
export type DecimalCodes = "code-points" | "bytes";
/** Bits of a fixed-size integer. 0 leaves the number as short as it is, with a minus sign if it has one. */
export type Width = 0 | 8 | 16 | 32 | 64;

export interface NumberOptions {
	/** Each line is one number: 1111 0000 is 240 and 1,024 is 1024. */
	onePerLine?: boolean;
	width?: Width;
}

export interface Converted {
	output: string;
	/** Something the visitor should know about a result that is still shown. */
	note?: string;
	/** How many numbers went in. One hex number can come out as several groups of bits. */
	numbers?: number;
}

const JOIN: Record<Separator, string> = { space: " ", none: "", comma: ", ", newline: "\n" };
const NAMES: Record<ByteBase, string> = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" };
const DIGITS: Record<ByteBase, RegExp> = { 2: /[^01]/, 8: /[^0-7]/, 10: /\D/, 16: /[^0-9a-f]/i };
const RANGE: Record<ByteBase, string> = { 2: "0 and 1", 8: "0 to 7", 10: "0 to 9", 16: "0 to 9 and A to F" };
const PREFIX: Record<ByteBase, RegExp> = { 2: /^0b/i, 8: /^0o/i, 10: /^$/, 16: /^(?:0x|#)/i };
const SUFFIX: Partial<Record<ByteBase, RegExp>> = { 2: /(?<=[01])b$/i, 16: /(?<=[0-9a-f])h$/i };
const LITERAL: Record<ByteBase, string> = { 2: "0b", 8: "0o", 10: "", 16: "0x" };

const tokensOf = (input: string) => input.trim().split(/[\s,;]+/).filter(Boolean);

/** One group of digits without its prefix. `negative` only for whole numbers. */
export function readToken(token: string, base: ByteBase): { digits: string; negative: boolean } {
	const negative = /^[-−]/.test(token);
	const digits = token.replace(/^[-−+]/, "").replace(PREFIX[base], "").replace(SUFFIX[base] ?? /^$/, "").replace(/(?<=.)_(?=.)/g, "");
	const wrong = DIGITS[base].exec(digits)?.[0];
	if (wrong === ".") throw new Error(`“${token.slice(0, 40)}” is not a whole number. This page converts whole numbers only. The Number Base Converter also reads fractions.`);
	if (!digits || wrong) throw new Error(`“${token.slice(0, 40)}” is not ${base === 8 ? "an" : "a"} ${NAMES[base]} number. Use only the digits ${RANGE[base]}.`);
	return { digits, negative };
}

const minus = (token: string) => token.replace(/^-/, "−").slice(0, 40);

/** The value as two's complement, padded to the width. */
function toFixed(value: bigint, to: ByteBase, width: Exclude<Width, 0>, token: string): string {
	const size = 1n << BigInt(width);
	if (value >= size || value < -(size >> 1n)) throw new Error(`${minus(token)} does not fit in ${width} bits, which hold ${minus(String(-(size >> 1n)))} to ${size - 1n}.`);
	const digits = Math.ceil(width / Math.log2(to));
	return (value < 0n ? value + size : value).toString(to).toUpperCase().padStart(digits, "0");
}

/** Bits of the given width as a signed number: the highest bit counts as negative. */
function fromFixed(value: bigint, width: Exclude<Width, 0>, token: string): bigint {
	const size = 1n << BigInt(width);
	if (value < 0n) throw new Error(`${minus(token)} has a minus sign. In two's complement the first bit is the sign, so enter the digits without it.`);
	if (value >= size) throw new Error(`${minus(token)} needs ${value.toString(2).length} bits, so it does not fit in ${width}.`);
	return value >= size >> 1n ? value - size : value;
}

export function readNumber(token: string, base: ByteBase): bigint {
	const { digits, negative } = readToken(token, base);
	const value = BigInt(LITERAL[base] + digits);
	return negative ? -value : value;
}

export function convertNumber(token: string, from: ByteBase, to: ByteBase, width: Width = 0): string {
	const value = readNumber(token, from);
	if (width && from === 10) return toFixed(value, to, width, token);
	return (width && to === 10 ? fromFixed(value, width, token) : value).toString(to).toUpperCase();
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

/** Splits the input into numbers. A comma can separate two numbers or the thousands of one. */
export function numbersIn(input: string, from: ByteBase, onePerLine = false): { tokens: string[]; note?: string } {
	if (onePerLine) return { tokens: input.split("\n").map((line) => line.replace(/[\s,]+/g, "")).filter(Boolean) };
	const notes: string[] = [];
	const text = from !== 10 ? input : input.replace(/(?<!\S)[-−+]?\d{1,3}(?:,\d{2,3})*,\d{3}(?![^\s;])/g, (chunk) => {
		// Nobody writes 024 in a list, so 1,024 is one number. 128,255 can be either.
		const groups = chunk.split(",");
		if (groups.slice(1).some((group) => group.startsWith("0"))) {
			notes.push(`${chunk} was read as one number.`);
			return groups.join("");
		}
		notes.push(`${chunk} was read as ${groups.length} numbers. If it is one, take the commas out.`);
		return chunk;
	});
	const tokens = tokensOf(text);
	if (from === 2 && tokens.length > 1 && tokens.every((token) => /^[01]{4}$/.test(token))) notes.push(`This was read as ${tokens.length} separate numbers. If the spaces only group the digits of one number, turn on “One number on each line”.`);
	return { tokens, note: notes.slice(0, 2).join(" ") || undefined };
}

export function convertNumbers(input: string, from: ByteBase, to: ByteBase, separator: Separator, { onePerLine = false, width = 0 }: NumberOptions = {}): Converted {
	const { tokens, note } = numbersIn(input, from, onePerLine);
	const parts = tokens.map((token) => {
		// The bytes of one hex number stay together when a comma or a new line separates the numbers.
		if (from === 16 && to === 2) return hexToBits(token).join(separator === "none" ? "" : " ");
		return from === 2 && to === 16 ? bitsToHex(token) : convertNumber(token, from, to, width);
	});
	const notes = [note];
	if (from === 10 && !width && parts.some((part) => part.startsWith("-"))) notes.push("Negative numbers are written with a minus sign. Choose a fixed size to see them as a computer stores them.");
	if (separator === "none" && parts.length > 1 && !width) notes.push("Without a separator nobody can tell where one number ends and the next begins.");
	return { output: parts.join(JOIN[separator]), note: notes.filter(Boolean).join(" ") || undefined, numbers: tokens.length };
}

const NO_GAPS = "Without a separator the codes cannot be told apart, so this cannot be turned back into text with certainty.";

export function encodeText(text: string, to: ByteBase, separator: Separator, codes: DecimalCodes = "bytes"): Converted {
	const note = to === 10 && separator === "none" && text.length > 1 ? { note: NO_GAPS } : {};
	if (to === 10 && codes === "code-points") return { output: Array.from(text, (char) => String(char.codePointAt(0))).join(JOIN[separator]), ...note };
	return { output: textToBase(text, to, separator), ...note };
}

/** For the pages that say ASCII: names the characters that are not. */
export function asciiNote(text: string, codes: DecimalCodes): string | undefined {
	const others = [...new Set(Array.from(text).filter((char) => (char.codePointAt(0) as number) > 127))];
	if (!others.length) return undefined;
	const names = others.slice(0, 5).join(" ") + (others.length > 5 ? ` and ${others.length - 5} more` : "");
	return `Not in ASCII, which ends at 127: ${names}. ${codes === "bytes" ? "Each of these is two to four UTF-8 bytes." : "The numbers above 127 are Unicode code points."}`;
}

/** 72101108108111 can be cut in one way only if every code is a printable ASCII character: 32 to 99, or 100 to 126. */
function cutRun(token: string): string[] | null {
	const codes = token.match(/1[0-2]\d|[3-9]\d/g);
	return codes && codes.join("") === token && codes.every((code) => Number(code) < 127) ? codes : null;
}

function codePointsToText(input: string): string {
	return tokensOf(input)
		.map((token) => {
			const { digits, negative } = readToken(token, 10);
			const code = Number(digits);
			if (negative || code > 0x10ffff) throw new Error(`“${token.slice(0, 40)}” is not a character code. Unicode stops at 1114111. Put a space or a comma between the codes.`);
			if (code >= 0xd800 && code <= 0xdfff) throw new Error(`${code} is half of a surrogate pair, not a character of its own.`);
			return String.fromCodePoint(code);
		})
		.join("");
}

const INVALID_UTF8 = "Some of these bytes are not valid UTF-8. They are shown as �, so the text may come from an older encoding, or a digit is missing.";
const ZERO_BYTES = "There are zero bytes in here. If the text looks stretched, it is UTF-16, where a letter takes two bytes.";

const ESCAPES = { 8: /\\([0-7]{1,3})/g, 16: /\\x([0-9a-f]{1,2})/gi } as const;

/** \303\251 and \xc3\xa9, as Git, C and Python print bytes. Letters between them stay as they are. */
function readEscapes(input: string, base: 8 | 16): Uint8Array | null {
	const pieces = input.split(ESCAPES[base]);
	if (pieces.length === 1) return null;
	const onlyCodes = pieces.every((piece, index) => index % 2 === 1 || /^[\s,;"']*$/.test(piece));
	return Uint8Array.from(pieces.flatMap((piece, index) => (index % 2 ? [Number.parseInt(piece, base) & 255] : onlyCodes ? [] : Array.from(new TextEncoder().encode(piece)))));
}

export function decodeText(input: string, from: ByteBase, codes: DecimalCodes = "bytes"): Converted {
	const notes: string[] = [];
	let source = input;
	if (from === 10) {
		// Codes from HTML, such as &#72;
		source = source.replace(/&#(?=\d)/g, " ");
		const limit = codes === "bytes" ? 255 : 0x10ffff;
		source = tokensOf(source)
			.map((token) => {
				const run = Number(token) > limit ? cutRun(token) : null;
				if (run) notes[0] = "The codes were not separated. They were cut into the numbers from 32 to 126, which are the printable ASCII characters.";
				return run?.join(" ") ?? token;
			})
			.join(" ");
		if (codes === "code-points") return { output: codePointsToText(source), note: notes[0] };
	}
	// 48-65-6C and 48:65:6C, as .NET, Wireshark and certificates print bytes, %48%65 from an address, and 0x480x65.
	const escaped = from === 8 || from === 16 ? readEscapes(source, from) : null;
	if (from === 16) source = source.replace(/(?<=[0-9a-f])[-:](?=[0-9a-f])|%|0x/gi, " ");
	const { text, exact } = bytesToText(escaped ?? parseBytes(source, from));
	if (!exact) notes.push(INVALID_UTF8);
	if (text.includes("\0")) notes.push(ZERO_BYTES);
	return { output: text, note: notes.join(" ") || undefined };
}
