import { add, neg, rat, type Rational } from "./rational";

export const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
/** Longest number accepted, so a pasted file cannot freeze the page. */
export const MAX_DIGITS = 4000;
/** Fraction digits worked out before the result is cut. */
const MAX_FRACTION = 64;
const MAX_NAMED_REPEAT = 12;

const PREFIX: Record<number, RegExp> = { 2: /^0b/i, 8: /^0o/i, 16: /^(?:0x|#)/i };

export type ParsedBase = { ok: true; value: Rational } | { ok: false; error: string };

export function digitRange(base: number): string {
	if (base <= 10) return `0 to ${base - 1}`;
	return base === 11 ? "0 to 9 and A" : `0 to 9 and A to ${DIGITS[base - 1]}`;
}

/** Reads digits in any base from 2 to 36, with an optional sign, prefix, separators and fraction. */
export function parseInBase(raw: string, base: number): ParsedBase {
	let text = raw.normalize("NFKC").replace(/\u2212/g, "-").replace(/[\s_']/g, "");
	const negative = text.startsWith("-");
	text = text.replace(/^[+-]/, "").replace(PREFIX[base] ?? /^$/, "");
	if (/^\d{1,3}(,\d{2,3})*,\d{3}(\.\d*)?$/.test(text)) text = text.replace(/,/g, "");
	if (!text || text === ".") return { ok: false, error: `Enter a base-${base} number. Its digits are ${digitRange(base)}.` };
	if (text.length > MAX_DIGITS) return { ok: false, error: `That is ${text.length} digits. This page stops at ${MAX_DIGITS}.` };

	const parts = text.toUpperCase().split(".");
	if (parts.length > 2) return { ok: false, error: "A number can have only one point." };
	const allowed = DIGITS.slice(0, base);
	for (const char of parts.join("")) {
		if (!allowed.includes(char)) return { ok: false, error: `"${char}" is not a base-${base} digit. Base ${base} uses ${digitRange(base)}.` };
	}
	const [whole, fraction = ""] = parts;
	const value = add(rat(digitsToInt(whole, base)), rat(digitsToInt(fraction, base), BigInt(base) ** BigInt(fraction.length)));
	return { ok: true, value: negative ? neg(value) : value };
}

function digitsToInt(digits: string, base: number): bigint {
	const b = BigInt(base);
	let total = 0n;
	for (const char of digits) total = total * b + BigInt(DIGITS.indexOf(char));
	return total;
}

export interface BaseText {
	/** Sign, whole part and fraction, without a prefix. */
	text: string;
	/** False when the fraction does not end within the limit and was cut. */
	exact: boolean;
	/** The digits that repeat forever, when the block is short enough to name. */
	repeats?: string;
}

/** Long division, watching the remainders to find the repeating block. */
export function toBase(value: Rational, base: number): BaseText {
	const negative = value.n < 0n;
	const n = negative ? -value.n : value.n;
	const whole = (n / value.d).toString(base).toUpperCase();
	const sign = negative ? "-" : "";
	let rest = n % value.d;
	if (rest === 0n) return { text: sign + whole, exact: true };

	const b = BigInt(base);
	const seen = new Map<string, number>();
	let fraction = "";
	while (rest !== 0n && fraction.length < MAX_FRACTION) {
		const key = rest.toString();
		const start = seen.get(key);
		if (start !== undefined) {
			const block = fraction.slice(start);
			let shown = fraction;
			while (shown.length + block.length <= 24) shown += block;
			return { text: `${sign}${whole}.${shown}`, exact: false, repeats: block.length <= MAX_NAMED_REPEAT ? block : undefined };
		}
		seen.set(key, fraction.length);
		rest *= b;
		fraction += DIGITS[Number(rest / value.d)];
		rest %= value.d;
	}
	return { text: `${sign}${whole}.${fraction}`, exact: rest === 0n };
}

const GROUP_SIZE: Record<number, number> = { 2: 4, 8: 3, 10: 3, 16: 4 };

/** Spaces between groups: four binary or hex digits, three octal or decimal ones. */
export function groupDigits(text: string, base: number): string {
	const size = GROUP_SIZE[base] ?? 4;
	const [whole, fraction] = text.split(".");
	const sign = whole.startsWith("-") ? "-" : "";
	const grouped = whole.slice(sign.length).replace(new RegExp(`\\B(?=(.{${size}})+$)`, "g"), " ");
	return sign + grouped + (fraction ? `.${fraction.replace(new RegExp(`(.{${size}})(?=.)`, "g"), "$1 ")}` : "");
}

export interface FixedWidth {
	fits: boolean;
	unsigned?: string;
	signed?: string;
	hex?: string;
	binary?: string;
}

/** The value as a register of `bits` bits holds it. Null for a value with a fraction. */
export function fixedWidth(value: Rational, bits: number): FixedWidth | null {
	if (value.d !== 1n) return null;
	const size = 1n << BigInt(bits);
	const half = size >> 1n;
	if (value.n >= size || value.n < -half) return { fits: false };
	const pattern = value.n < 0n ? value.n + size : value.n;
	return {
		fits: true,
		unsigned: pattern.toString(),
		signed: (pattern >= half ? pattern - size : pattern).toString(),
		hex: pattern.toString(16).toUpperCase().padStart(bits / 4, "0"),
		binary: pattern.toString(2).padStart(bits, "0"),
	};
}

export function bitLength(value: Rational): number | null {
	if (value.d !== 1n || value.n === 0n) return value.n === 0n ? 1 : null;
	return (value.n < 0n ? -value.n : value.n).toString(2).length;
}
