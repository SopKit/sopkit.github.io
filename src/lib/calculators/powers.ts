import {
	absBig,
	decimalText,
	fractionText,
	lnRational,
	numberText,
	parseRational,
	rational,
	scientificText,
	tryParseRational,
	toNumber,
	type Rational,
} from "./rational";

const MAX_RESULT_DIGITS = 10_000;

/** 1.05 stays 1.05 and 1/3 stays 1/3. */
function shown(value: Rational): string {
	const decimal = decimalText(value, 12, 12);
	return decimal.exact ? decimal.text : fractionText(value);
}
const bracket = (value: Rational) => (/^[\d.]+$/.test(shown(value)) ? shown(value) : `(${shown(value)})`);

function rootName(n: bigint): string {
	if (n === 2n) return "Square root";
	if (n === 3n) return "Cube root";
	const tail = n % 100n;
	const suffix = tail >= 11n && tail <= 13n ? "th" : ({ "1": "st", "2": "nd", "3": "rd" }[String(n % 10n)] ?? "th");
	return `${n}${suffix} root`;
}

/** Text for e^ln, also beyond the range of a double. */
function fromLn(ln: number, negative: boolean): string {
	const sign = negative ? "−" : "";
	const direct = Math.exp(ln);
	if (Number.isFinite(direct) && direct > 1e-300) return sign + numberText(direct);
	const log10 = ln / Math.LN10;
	const exponent = Math.floor(log10);
	return `${sign}${numberText(10 ** (log10 - exponent), 6)} × 10^${String(exponent).replace("-", "−")}`;
}

export interface PowerResult {
	/** Exact value when the result is rational and short enough to print. */
	exact: Rational | null;
	text: string | null;
	note?: string;
}

/** base^exponent over the real numbers. */
export function power(base: Rational, exponent: Rational): PowerResult {
	if (base.n === 0n) {
		if (exponent.n === 0n) {
			return { exact: rational(1n), text: "1", note: "0^0 is 1 by the convention used in algebra and in most software. As a limit it has no fixed value." };
		}
		if (exponent.n < 0n) return { exact: null, text: null, note: "undefined, because a negative power of 0 means dividing by 0." };
		return { exact: rational(0n), text: "0" };
	}
	const [top, root] = [exponent.n, exponent.d];
	if (root === 1n) {
		const size = absBig(top);
		const digits = (Number(size) * Math.max(lnRational(rational(absBig(base.n))), lnRational(rational(base.d)))) / Math.LN10;
		if (digits < MAX_RESULT_DIGITS && size <= 1_000_000n) {
			const [n, d] = [base.n ** size, base.d ** size];
			const exact = top < 0n ? rational(d, n) : rational(n, d);
			return { exact, text: decimalText(exact).text };
		}
		const text = fromLn(lnRational({ n: absBig(base.n), d: base.d }) * toNumber(exponent), base.n < 0n && top % 2n !== 0n);
		return { exact: null, text };
	}
	if (base.n < 0n && root % 2n === 0n) {
		return { exact: null, text: null, note: "no real value, because an even root of a negative number is not real." };
	}
	const negative = base.n < 0n && top % 2n !== 0n;
	const positive = { n: absBig(base.n), d: base.d };
	const ln = lnRational(positive);
	const estimate = Math.abs(ln) < 700 ? toNumber(positive) ** toNumber(exponent) : Number.NaN;
	const text = Number.isFinite(estimate) && estimate > 1e-300 ? (negative ? "−" : "") + numberText(estimate) : fromLn(ln * toNumber(exponent), negative);
	// Keep the exact fraction when the root comes out even, as in 64^(1/3) = 4.
	const guess = tryParseRational(text.replace("−", "-"));
	if (guess && root <= 60n && absBig(top) <= 60n && !text.includes("×")) {
		const left = rational(guess.n ** root, guess.d ** root);
		const right = top < 0n ? rational(base.d ** -top, base.n ** -top) : rational(base.n ** top, base.d ** top);
		if (left.n === right.n && left.d === right.d) return { exact: guess, text: decimalText(guess).text };
	}
	return { exact: null, text };
}

export function powerReport(rawBase: string, rawExponent: string): { name: string; text: string }[] {
	const base = parseRational(rawBase, "the base");
	const exponent = parseRational(rawExponent, "the exponent");
	if (Math.abs(toNumber(exponent)) > 1e9) throw new Error("Use an exponent between −1,000,000,000 and 1,000,000,000.");

	const raised = power(base, exponent);
	const label = `${bracket(base)}^${bracket(exponent)}`;
	const lines: string[] = [];
	if (raised.text === null) lines.push(`${label}: ${raised.note}`);
	else {
		const whole = raised.exact && raised.exact.d === 1n ? String(raised.exact.n).replace("-", "−") : null;
		const decimal = raised.exact ? decimalText(raised.exact) : null;
		if (whole) {
			lines.push(`${label} = ${whole}`);
			if (whole.length > 15) lines.push(`Scientific notation: ${scientificText(raised.exact!)}`, `Digits: ${whole.replace("−", "").length}`);
		} else if (decimal?.exact) {
			lines.push(`${label} = ${decimal.text}`);
		} else lines.push(`${label} ≈ ${raised.text}`);
		if (raised.exact && !whole) {
			const text = fractionText(raised.exact);
			if (text.length <= 60) lines.push(`As a fraction: ${text}`);
		}
		if (raised.note) lines.push(raised.note);
	}
	const results = [{ name: "Power", text: lines.join("\n") }];

	// "Root degree" only makes sense for whole numbers from 2 up.
	if (exponent.d === 1n && exponent.n >= 2n) {
		const root = power(base, rational(1n, exponent.n));
		const name = `${rootName(exponent.n)} of ${shown(base)}`;
		if (root.text === null) results.push({ name: "Root", text: `${name}: ${root.note}` });
		else {
			const lines = [`${name} ${root.exact && decimalText(root.exact).exact ? "=" : "≈"} ${root.text}`];
			if (base.n > 0n && exponent.n % 2n === 0n) lines.push(`−${root.text} is a root as well, because an even power removes the sign.`);
			results.push({ name: "Root", text: lines.join("\n") });
		}
	}
	return results;
}

export function logReport(rawValue: string, rawBase: string): string {
	const value = parseRational(rawValue, "a value");
	const useE = /^e$/i.test(String(rawBase ?? "").trim());
	const base = useE ? null : parseRational(rawBase, "a base, for example 2, 10 or e");
	if (value.n === 0n) throw new Error("The logarithm of 0 is undefined. No power of the base gives 0; as a value shrinks towards 0 its log falls without limit.");
	if (value.n < 0n) throw new Error("A negative number has no real logarithm, because a positive base raised to any power stays positive.");
	if (base && base.n <= 0n) throw new Error("The base must be greater than 0.");
	if (base && base.n === base.d) throw new Error("The base cannot be 1: every power of 1 is 1.");

	const ln = lnRational(value);
	const inBase = (b: Rational | null) => {
		if (!b) return numberText(ln);
		return numberText(ln / lnRational(b));
	};
	/** True when base^answer gives the value back exactly, as in 4^1.5 = 8. */
	const confirmed = (answer: string) => {
		const guess = base && !answer.includes("×") ? tryParseRational(answer) : null;
		const check = guess && guess.d <= 60n && Math.abs(toNumber(guess)) <= 5000 ? power(base!, guess).exact : null;
		return Boolean(check && check.n === value.n && check.d === value.d);
	};
	const baseText = base ? shown(base) : "e";
	const main = inBase(base);
	const v = decimalText(value, 12);
	const equals = main === "0" || confirmed(main) ? "=" : "≈";
	const lines = [
		`log base ${baseText} of ${v.text} ${equals} ${main}`,
		`Because ${base ? bracket(base) : "e"}^${main.startsWith("−") ? `(${main})` : main} ${equals} ${v.text}`,
		"",
	];
	lines.push(`Natural log (ln, base e): ${inBase(null)}`, `Common log (base 10): ${inBase(rational(10n))}`, `Binary log (base 2): ${inBase(rational(2n))}`);
	if (base) lines.push("", `Change of base: ln(${v.text}) ÷ ln(${baseText}) = ${numberText(ln, 10)} ÷ ${numberText(lnRational(base), 10)}`);
	return lines.join("\n");
}

