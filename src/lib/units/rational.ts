/**
 * Exact fractions on BigInt. Unit factors such as 0.45359237 or 1852/3600 stay
 * exact, so a result never shows floating-point noise and the page can say
 * whether a number is exact or rounded.
 */

export interface Rational {
	/** Numerator, carries the sign. */
	n: bigint;
	/** Denominator, always above zero. */
	d: bigint;
}

function gcd(a: bigint, b: bigint): bigint {
	let x = a < 0n ? -a : a;
	let y = b < 0n ? -b : b;
	while (y > 0n) [x, y] = [y, x % y];
	return x;
}

export function rat(n: bigint | number, d: bigint | number = 1n): Rational {
	let num = BigInt(n);
	let den = BigInt(d);
	if (den === 0n) throw new RangeError("Division by zero");
	if (den < 0n) {
		num = -num;
		den = -den;
	}
	const g = gcd(num, den) || 1n;
	return { n: num / g, d: den / g };
}

/** Reads a plain decimal constant such as "0.0254", "-32" or "1.602e-19". */
export function dec(text: string): Rational {
	const match = /^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(text);
	if (!match || (!match[2] && !match[3])) throw new RangeError(`Not a decimal: ${text}`);
	const fraction = match[3] ?? "";
	const digits = BigInt((match[2] || "") + fraction || "0");
	const exponent = Number(match[4] ?? 0) - fraction.length;
	const signed = match[1] === "-" ? -digits : digits;
	return exponent >= 0 ? rat(signed * 10n ** BigInt(exponent)) : rat(signed, 10n ** BigInt(-exponent));
}

export const add = (a: Rational, b: Rational): Rational => rat(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a: Rational, b: Rational): Rational => rat(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a: Rational, b: Rational): Rational => rat(a.n * b.n, a.d * b.d);
export const div = (a: Rational, b: Rational): Rational => rat(a.n * b.d, a.d * b.n);
export const neg = (a: Rational): Rational => ({ n: -a.n, d: a.d });
export const abs = (a: Rational): Rational => (a.n < 0n ? neg(a) : a);

/** Negative, zero or positive, like a sort comparator. */
export function cmp(a: Rational, b: Rational): number {
	const diff = a.n * b.d - b.n * a.d;
	return diff < 0n ? -1 : diff > 0n ? 1 : 0;
}

export const isZero = (a: Rational): boolean => a.n === 0n;

/** Whole part, towards zero. */
export const truncate = (a: Rational): bigint => a.n / a.d;

/** Rounds to a multiple of 10^-places, halves away from zero. */
export function roundTo(a: Rational, places: number): Rational {
	const scale = 10n ** BigInt(Math.abs(places));
	const scaled = places >= 0 ? rat(a.n * scale, a.d) : rat(a.n, a.d * scale);
	const magnitude = scaled.n < 0n ? -scaled.n : scaled.n;
	const whole = (2n * magnitude + scaled.d) / (2n * scaled.d);
	const signed = scaled.n < 0n ? -whole : whole;
	return places >= 0 ? rat(signed, scale) : rat(signed * scale);
}

/** Nearest double. Safe for any size, because the division is done on scaled integers. */
export function toNumber(a: Rational): number {
	if (a.n === 0n) return 0;
	return Number(toExponential(a, 17));
}

/** floor(log10(|a|)) for a non-zero value. */
export function magnitude(a: Rational): number {
	const n = a.n < 0n ? -a.n : a.n;
	let guess = n.toString().length - a.d.toString().length;
	const power = guess >= 0 ? rat(10n ** BigInt(guess)) : rat(1n, 10n ** BigInt(-guess));
	if (cmp({ n, d: a.d }, power) < 0) guess -= 1;
	return guess;
}

function toExponential(a: Rational, significant: number): string {
	const exponent = magnitude(a);
	const rounded = roundTo(a, significant - 1 - exponent);
	const shifted = magnitude(rounded);
	const digits = mul(abs(rounded), shifted >= 0 ? rat(1n, 10n ** BigInt(shifted)) : rat(10n ** BigInt(-shifted)));
	return `${a.n < 0n ? "-" : ""}${plainDecimal(digits)}e${shifted}`;
}

/** Digits after the point when the decimal form ends, otherwise null (1/3, for example). */
export function decimalPlaces(a: Rational): number | null {
	let d = a.d;
	let twos = 0;
	let fives = 0;
	while (d % 2n === 0n) {
		d /= 2n;
		twos += 1;
	}
	while (d % 5n === 0n) {
		d /= 5n;
		fives += 1;
	}
	return d === 1n ? Math.max(twos, fives) : null;
}

/** Every digit of a value whose decimal form ends. */
export function plainDecimal(a: Rational): string {
	const places = decimalPlaces(a);
	if (places === null) throw new RangeError("Decimal does not end");
	const scaled = ((a.n < 0n ? -a.n : a.n) * 10n ** BigInt(places)) / a.d;
	const digits = scaled.toString().padStart(places + 1, "0");
	const whole = digits.slice(0, digits.length - places);
	const fraction = places > 0 ? `.${digits.slice(-places)}` : "";
	return `${a.n < 0n ? "-" : ""}${whole}${fraction}`;
}
