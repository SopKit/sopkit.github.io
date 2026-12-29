/**
 * Exact fractions on BigInt, shared by the fraction, quadratic, power,
 * logarithm and modulo calculators. Every value is kept in lowest terms with a
 * positive denominator, so 0.1 + 0.2 is 3/10 and not 0.30000000000000004.
 */

export interface Rational {
	n: bigint;
	d: bigint;
}

const VULGAR: Record<string, string> = {
	"½": "1/2", "⅓": "1/3", "⅔": "2/3", "¼": "1/4", "¾": "3/4", "⅕": "1/5", "⅖": "2/5", "⅗": "3/5", "⅘": "4/5",
	"⅙": "1/6", "⅚": "5/6", "⅐": "1/7", "⅛": "1/8", "⅜": "3/8", "⅝": "5/8", "⅞": "7/8", "⅑": "1/9", "⅒": "1/10",
};

const MAX_EXPONENT = 5000;

export function absBig(value: bigint): bigint {
	return value < 0n ? -value : value;
}

export function gcdBig(a: bigint, b: bigint): bigint {
	let x = absBig(a);
	let y = absBig(b);
	while (y !== 0n) [x, y] = [y, x % y];
	return x;
}

export function rational(n: bigint, d: bigint = 1n): Rational {
	if (d === 0n) throw new Error("The bottom number of a fraction cannot be 0.");
	const g = gcdBig(n, d) || 1n;
	return d < 0n ? { n: -n / g, d: -d / g } : { n: n / g, d: d / g };
}

export const add = (a: Rational, b: Rational) => rational(a.n * b.d + b.n * a.d, a.d * b.d);
export const subtract = (a: Rational, b: Rational) => rational(a.n * b.d - b.n * a.d, a.d * b.d);
export const multiply = (a: Rational, b: Rational) => rational(a.n * b.n, a.d * b.d);
export const divide = (a: Rational, b: Rational) => rational(a.n * b.d, a.d * b.n);
export const negate = (a: Rational): Rational => ({ n: -a.n, d: a.d });

/** Rounds towards minus infinity. */
export function floorDiv(n: bigint, d: bigint): bigint {
	const q = n / d;
	return n % d !== 0n && n < 0n !== d < 0n ? q - 1n : q;
}

function parseDecimal(text: string): Rational | null {
	const match = /^(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(text);
	if (!match || !(match[1] || match[2])) return null;
	const exponent = Number(match[3] ?? 0) - (match[2] ?? "").length;
	if (Math.abs(exponent) > MAX_EXPONENT) return null;
	const digits = BigInt((match[1] ?? "") + (match[2] ?? ""));
	return exponent >= 0 ? rational(digits * 10n ** BigInt(exponent)) : rational(digits, 10n ** BigInt(-exponent));
}

/**
 * Reads 7, -2.5, 1.2e6, 3/4, 1 1/2 and 1½. Thousands commas are accepted only
 * where they belong. Returns null when the text is not a number.
 */
export function tryParseRational(raw: string): Rational | null {
	let text = String(raw ?? "").trim().replace(/[−–]/g, "-").replace(/[⁄÷]/g, "/");
	text = text.replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅐⅛⅜⅝⅞⅑⅒]/g, (char) => ` ${VULGAR[char]}`).trim();
	const sign = text.startsWith("-") ? -1n : 1n;
	text = text.replace(/^[+-]\s*/, "");
	if (!text || text.length > MAX_EXPONENT) return null;
	if (/,/.test(text)) {
		if (!/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(text)) return null;
		text = text.replace(/,/g, "");
	}
	let whole = 0n;
	const mixed = /^(\d+)\s+(\d+\s*\/\s*\d+)$/.exec(text);
	if (mixed) {
		whole = BigInt(mixed[1]);
		text = mixed[2];
	}
	const parts = text.split("/");
	if (parts.length > 2) return null;
	const bottomNegative = parts.length === 2 && /^\s*-/.test(parts[1]);
	const top = parseDecimal(parts[0].trim());
	const bottom = parts.length === 2 ? parseDecimal(parts[1].trim().replace(/^[+-]\s*/, "")) : rational(1n);
	if (!top || !bottom) return null;
	if (bottom.n === 0n) throw new Error("The bottom number of a fraction cannot be 0.");
	const value = add(divide(top, bottom), rational(whole));
	return rational(value.n * sign * (bottomNegative ? -1n : 1n), value.d);
}

export function parseRational(raw: string, label: string): Rational {
	const text = String(raw ?? "").trim();
	if (!text) throw new Error(`Enter ${label}.`);
	const value = tryParseRational(text);
	if (!value) throw new Error(`“${text.slice(0, 40)}” is not a number the calculator can read for ${label}. Use forms such as 7, -2.5, 3/4 or 1 1/2.`);
	return value;
}

const minus = (text: string) => text.replace("-", "−");

export function fractionText(value: Rational): string {
	return minus(value.d === 1n ? String(value.n) : `${value.n}/${value.d}`);
}

/** 23/20 becomes "1 3/20"; null when the value is whole or smaller than 1. */
export function mixedText(value: Rational): string | null {
	const top = absBig(value.n);
	if (value.d === 1n || top < value.d) return null;
	return `${value.n < 0n ? "−" : ""}${top / value.d} ${top % value.d}/${value.d}`;
}

export function sameRational(a: Rational, b: Rational): boolean {
	return a.n === b.n && a.d === b.d;
}

/** Position of the first significant digit: 0 for 1 to 9.99, -1 for 0.1, 2 for 100. */
export function magnitude(value: Rational): number {
	const top = absBig(value.n);
	if (top === 0n) return 0;
	let guess = String(top).length - String(value.d).length;
	const scaled = guess >= 0 ? top < value.d * 10n ** BigInt(guess) : top * 10n ** BigInt(-guess) < value.d;
	if (scaled) guess--;
	return guess;
}

/** Digits of value × 10^places, rounded half away from zero. */
function scaledDigits(value: Rational, places: number): bigint {
	const top = absBig(value.n) * (places >= 0 ? 10n ** BigInt(places) : 1n);
	const bottom = value.d * (places < 0 ? 10n ** BigInt(-places) : 1n);
	return (2n * top + bottom) / (2n * bottom);
}

function terminates(d: bigint): boolean {
	let rest = d;
	while (rest % 10n === 0n) rest /= 10n;
	while (rest % 5n === 0n) rest /= 5n;
	while (rest % 2n === 0n) rest /= 2n;
	return rest === 1n;
}

export interface DecimalText {
	text: string;
	exact: boolean;
}

/**
 * Decimal form. Exact when it ends within `exactDigits` digits, otherwise
 * rounded to `significant` digits. Very large or small values use × 10^n.
 */
export function decimalText(value: Rational, significant = 12, exactDigits = 24): DecimalText {
	if (value.n === 0n) return { text: "0", exact: true };
	const sign = value.n < 0n ? "−" : "";
	const size = magnitude(value);
	const plain = (places: number): string => {
		if (places <= 0) return `${sign}${scaledDigits(value, places)}${"0".repeat(-places)}`;
		const digits = String(scaledDigits(value, places)).padStart(places + 1, "0");
		const text = `${digits.slice(0, -places)}.${digits.slice(-places)}`.replace(/\.?0+$/, "");
		return sign + text;
	};
	if (terminates(value.d) && Math.abs(size) <= exactDigits) {
		let places = 0;
		let rest = value.d;
		while (rest !== 1n && places <= exactDigits * 2) {
			places++;
			rest = rest / gcdBig(rest, 10n);
		}
		if (rest === 1n && places + Math.max(size, 0) + 1 <= exactDigits + 4) return { text: plain(places), exact: true };
	}
	if (size >= -6 && size < 21) return { text: plain(Math.max(significant - 1 - size, 0)), exact: value.d === 1n };
	return { text: scientificText(value, significant), exact: false };
}

/** "1.26765060023 × 10^30" */
export function scientificText(value: Rational, significant = 6): string {
	if (value.n === 0n) return "0";
	let size = magnitude(value);
	let digits = String(scaledDigits(value, significant - 1 - size));
	if (digits.length > significant) {
		size++;
		digits = digits.slice(0, significant);
	}
	const rest = digits.slice(1).replace(/0+$/, "");
	return `${value.n < 0n ? "−" : ""}${digits[0]}${rest ? `.${rest}` : ""} × 10^${minus(String(size))}`;
}

/** Closest double, also for values whose parts are far too big for Number(). */
export function toNumber(value: Rational): number {
	const direct = Number(value.n) / Number(value.d);
	if (Number.isFinite(direct) && Number(value.d) !== Infinity && (direct !== 0 || value.n === 0n)) return direct;
	const size = magnitude(value);
	return (value.n < 0n ? -1 : 1) * Number(`${scaledDigits(value, 17 - size)}e${size - 17}`);
}

/** Natural log of a positive value, without overflow. */
export function lnRational(value: Rational): number {
	const size = magnitude(value);
	const mantissa = Number(scaledDigits(value, 17 - size)) / 1e17;
	return Math.log(mantissa) + size * Math.LN10;
}

/** Exact square root scaled: floor(sqrt(value)). */
export function sqrtBig(value: bigint): bigint {
	if (value < 0n) throw new Error("Square root of a negative number.");
	if (value < 2n) return value;
	let x = 1n << BigInt(Math.ceil(value.toString(2).length / 2));
	for (;;) {
		const next = (x + value / x) >> 1n;
		if (next >= x) return x;
		x = next;
	}
}

/** Rounds a double to `digits` significant digits and prints it plainly. */
export function numberText(value: number, digits = 12): string {
	if (value === 0) return "0";
	const size = Math.floor(Math.log10(Math.abs(value)));
	if (size >= 21 || size < -7) {
		const [coefficient, exponent] = value.toExponential(digits - 1).split("e");
		const short = coefficient.includes(".") ? coefficient.replace(/\.?0+$/, "") : coefficient;
		return `${minus(short)} × 10^${minus(exponent.replace("+", ""))}`;
	}
	return minus(String(Number(value.toPrecision(digits))));
}
