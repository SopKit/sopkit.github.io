import { add, cmp, dec, decimalPlaces, div, isZero, magnitude, neg, plainDecimal, rat, roundTo, type Rational } from "./rational";

/** Largest power of ten accepted from the keyboard, so 1e999999 cannot freeze the page. */
const MAX_EXPONENT = 300;
const MAX_LENGTH = 400;

export type ParsedNumber = { ok: true; value: Rational; note?: string } | { ok: false; error: string };

const fail = (error: string): ParsedNumber => ({ ok: false, error });

/** Minus signs, thin spaces and full-width digits that arrive with pasted text. */
function normalise(raw: string): string {
	return raw
		.normalize("NFKC")
		.replace(/[\u2212\u2012\u2013]/g, "-")
		.replace(/\u2044/g, "/")
		.replace(/[\s\u00a0\u202f]+/g, " ")
		.trim();
}

const GROUPED = /^\d{1,3}(?:,\d{2,3})*,\d{3}$/;

/** Reads one unsigned decimal, or null. A lone comma that cannot be a separator is a decimal comma. */
function decimalPart(text: string): { value: Rational; note?: string } | null {
	let body = text.replace(/[ _']/g, "");
	let note: string | undefined;
	if (body.includes(",")) {
		const [whole, ...rest] = body.split(".");
		if (GROUPED.test(whole) && rest.length <= 1) {
			body = body.replace(/,/g, "");
		} else if (/^\d*,\d+$/.test(body)) {
			body = body.replace(",", ".");
			note = `Read as ${body.startsWith(".") ? `0${body}` : body} (comma used as the decimal sign).`;
		} else return null;
	}
	const match = /^(?:\d+\.?\d*|\.\d+)(?:e([+-]?\d{1,4}))?$/i.exec(body);
	if (!match || Math.abs(Number(match[1] ?? 0)) > MAX_EXPONENT) return null;
	return { value: dec(body), note };
}

/** Decimals, 1,234.5, 1.5e6, fractions such as 5/8 and mixed numbers such as 5 1/2. */
export function parseNumber(raw: string): ParsedNumber {
	const text = normalise(raw);
	if (!text) return fail("Enter a number to convert.");
	if (text.length > MAX_LENGTH) return fail(`That number is too long. Use ${MAX_LENGTH} characters or fewer.`);
	const negative = text.startsWith("-");
	const body = text.replace(/^[+-] ?/, "");
	const sign = (value: Rational) => (negative ? neg(value) : value);

	const fraction = /^(?:(\d+)[ -])?(\d+) ?\/ ?(\d+)$/.exec(body);
	if (fraction) {
		if (/^0+$/.test(fraction[3])) return fail("A fraction cannot have 0 below the line.");
		const part = rat(BigInt(fraction[2]), BigInt(fraction[3]));
		return { ok: true, value: sign(fraction[1] ? add(rat(BigInt(fraction[1])), part) : part) };
	}

	const parsed = decimalPart(body);
	if (parsed) return { ok: true, value: sign(parsed.value), note: parsed.note };
	return fail(`"${raw.trim().slice(0, 40)}" is not a number this page can read. Try 12.5, 1,234.5, 5 1/2 or 1.2e6.`);
}

export interface NumberText {
	/** For reading: grouped digits, or a power of ten for very large and very small values. */
	text: string;
	/** For pasting: plain digits, or 1.5e-9 notation. */
	plain: string;
	/** False when digits were dropped. */
	exact: boolean;
}

const SUPERSCRIPT: Record<string, string> = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };

function group(plain: string): string {
	const [whole, fraction] = plain.split(".");
	const grouped = whole.replace(/\B(?=(\d{3})+$)/g, ",");
	return fraction ? `${grouped}.${fraction}` : grouped;
}

export interface FormatOptions {
	/** Digits kept when the value has to be rounded. Whole-number digits are never dropped. */
	significant?: number;
	/** A value with this many digits or fewer is shown in full. */
	maxExact?: number;
	/** Fixed number of decimals. A value too small to survive it keeps three significant digits. */
	decimals?: number;
}

/** Shows every digit of a short exact value, otherwise rounds to `significant` digits. */
export function formatNumber(value: Rational, { significant = 7, maxExact = 16, decimals }: FormatOptions = {}): NumberText {
	if (isZero(value)) return { text: "0", plain: "0", exact: true };
	if (decimals !== undefined) {
		const rounded = roundTo(value, decimals);
		if (isZero(rounded)) return formatNumber(value, { significant: 3, maxExact: 3 });
		const [whole, fraction = ""] = plainDecimal(rounded).split(".");
		const plain = decimals > 0 ? `${whole}.${fraction.padEnd(decimals, "0")}` : whole;
		return { text: group(plain).replace("-", "−"), plain, exact: cmp(rounded, value) === 0 };
	}
	const size = magnitude(value);
	const places = decimalPlaces(value);
	const digits = places === null ? null : plainDecimal(value).replace(/^-?[0.]*|\./g, "");
	const exact = digits !== null && (places === 0 ? digits.replace(/0+$/, "") : digits).length <= maxExact;
	const scientific = size < -6 || size >= 15;
	const shown = exact ? value : roundTo(value, scientific ? significant - 1 - size : Math.max(0, significant - 1 - size));

	if (!scientific) {
		const plain = plainDecimal(shown);
		return { text: group(plain).replace("-", "−"), plain, exact };
	}
	const exponent = magnitude(shown);
	const power = 10n ** BigInt(Math.abs(exponent));
	const mantissa = plainDecimal(exponent >= 0 ? div(shown, rat(power)) : rat(shown.n * power, shown.d));
	const raised = String(exponent).replace(/./g, (c) => SUPERSCRIPT[c]);
	return { text: `${mantissa.replace("-", "−")} × 10${raised}`, plain: `${mantissa}e${exponent}`, exact };
}
