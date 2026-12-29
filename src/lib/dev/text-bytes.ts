/** Text to bytes and back, written in base 2, 8, 10 or 16. */

export type ByteBase = 2 | 8 | 10 | 16;
export type ByteSeparator = "space" | "none" | "comma" | "newline";

const WIDTH: Record<ByteBase, number> = { 2: 8, 8: 3, 10: 0, 16: 2 };
const SEPARATORS: Record<ByteSeparator, string> = { space: " ", none: "", comma: ", ", newline: "\n" };
const DIGITS: Record<ByteBase, RegExp> = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^\d+$/, 16: /^[0-9a-f]+$/i };
const PREFIX: Record<ByteBase, RegExp> = { 2: /^0b/i, 8: /^0o/i, 10: /^$/, 16: /^(?:0x|\\x)/i };
const NAME: Record<ByteBase, string> = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" };

export const formatByte = (byte: number, base: ByteBase) => byte.toString(base).toUpperCase().padStart(WIDTH[base], "0");

export function textToBase(text: string, base: ByteBase, separator: ByteSeparator = "space"): string {
	return Array.from(new TextEncoder().encode(text), (byte) => formatByte(byte, base)).join(SEPARATORS[separator]);
}

export function parseBytes(input: string, base: ByteBase): Uint8Array {
	const tokens = input.trim().split(/[\s,;]+/).filter(Boolean).map((token) => token.replace(PREFIX[base], ""));
	const bytes: number[] = [];
	for (const token of tokens) {
		if (!DIGITS[base].test(token)) {
			const wrong = Array.from(token).find((char) => !DIGITS[base].test(char)) ?? token;
			throw new Error(`“${wrong}” is not a ${NAME[base]} digit.`);
		}
		const width = WIDTH[base];
		// One unbroken run, such as 0100100001101001, is cut into whole bytes.
		if (width && token.length > width) {
			if (token.length % width) {
				throw new Error(`“${token.slice(0, 24)}${token.length > 24 ? "…" : ""}” has ${token.length} digits, which does not divide into groups of ${width}. A digit is missing or extra.`);
			}
			for (let i = 0; i < token.length; i += width) bytes.push(Number.parseInt(token.slice(i, i + width), base));
		} else bytes.push(Number.parseInt(token, base));
	}
	const large = bytes.find((byte) => byte > 255);
	if (large !== undefined) throw new Error(`${large.toString(base)} is larger than one byte (255). Each group must be a single byte.`);
	return Uint8Array.from(bytes);
}

/** `exact` is false when some bytes were not valid UTF-8 and were shown as the replacement character. */
export function bytesToText(bytes: Uint8Array): { text: string; exact: boolean } {
	try {
		return { text: new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes), exact: true };
	} catch {
		return { text: new TextDecoder("utf-8", { ignoreBOM: true }).decode(bytes), exact: false };
	}
}

export interface CharacterRow {
	char: string;
	codePoint: string;
	bytes: number[];
}

export function characterRows(text: string, limit = 40): CharacterRow[] {
	const rows: CharacterRow[] = [];
	for (const char of text) {
		if (rows.length === limit) break;
		const code = char.codePointAt(0) as number;
		rows.push({ char, codePoint: `U+${code.toString(16).toUpperCase().padStart(4, "0")}`, bytes: Array.from(new TextEncoder().encode(char)) });
	}
	return rows;
}
