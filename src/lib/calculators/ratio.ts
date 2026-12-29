// Ratios on exact fractions: simplest form, scaling to a new size, and sharing an amount.

import { add, decimalText, divide, fractionText, gcdBig, multiply, parseRational, rational, subtract, type Rational } from "./rational";

/** Smallest whole numbers in the same proportion. 1.5 : 0.5 gives 3 : 1. */
export function simplify(a: Rational, b: Rational): [bigint, bigint] {
	const x = a.n * b.d;
	const y = b.n * a.d;
	const divisor = gcdBig(x, y);
	return [x / divisor, y / divisor];
}

/** The partner of a new value, by the rule of three. */
export function scaleTo(a: Rational, b: Rational, known: Rational, side: "A" | "B"): Rational {
	return side === "A" ? divide(multiply(b, known), a) : divide(multiply(a, known), b);
}

/** Splits an amount into an A part and a B part that add up to it exactly. */
export function split(amount: Rational, a: Rational, b: Rational): [Rational, Rational] {
	const first = divide(multiply(amount, a), add(a, b));
	return [first, subtract(amount, first)];
}

function positive(text: string, label: string): Rational {
	const value = parseRational(text, label);
	if (value.n <= 0n) throw new Error(`Enter ${label} above 0. A ratio compares two amounts that both exist.`);
	return value;
}

const decimal = (value: Rational, digits = 6) => decimalText(value, digits, 15);

/** Decimal with "≈" in front when it had to be rounded. */
function show(value: Rational, digits = 6): string {
	const text = decimal(value, digits);
	return text.exact ? text.text : `≈ ${text.text}`;
}

export interface RatioInput {
	a: string;
	b: string;
	/** A new value for one side. Blank to skip. */
	known: string;
	side: "A" | "B";
	/** An amount to share. Blank to skip. */
	amount: string;
}

export function ratioReport(input: RatioInput): string {
	const a = positive(input.a, "the first number");
	const b = positive(input.b, "the second number");
	const [x, y] = simplify(a, b);
	const total = add(a, b);
	const hundred = rational(100n);
	const toOne = [decimal(divide(b, a)), decimal(divide(a, b))];
	const lines = [
		`Simplest form: ${x} : ${y}`,
		`With one side as 1: 1 : ${toOne[0].text} or ${toOne[1].text} : 1${toOne.every((t) => t.exact) ? "" : " (rounded)"}`,
		`A as a part of B: ${fractionText(rational(x, y))}${y === 1n ? "" : ` = ${show(divide(a, b))}`}`.replace("= ≈", "≈"),
		`Share of the whole: A ${show(multiply(divide(a, total), hundred), 5)}%, B ${show(multiply(divide(b, total), hundred), 5)}%`,
	];
	if (String(input.known ?? "").trim() !== "") {
		const known = positive(input.known, "the new number");
		const partner = scaleTo(a, b, known, input.side);
		const k = decimal(known).text;
		const p = decimal(partner);
		const [first, second] = [decimal(a).text, decimal(b).text];
		const equals = p.exact ? "=" : "≈";
		lines.push(
			`Scaled: ${first} : ${second} ${equals} ${input.side === "A" ? `${k} : ${p.text}` : `${p.text} : ${k}`}`,
			`Working: ${input.side === "A" ? `${second} × ${k} ÷ ${first}` : `${first} × ${k} ÷ ${second}`} ${equals} ${p.text}`,
		);
	}
	if (String(input.amount ?? "").trim() !== "") {
		const amount = positive(input.amount, "the amount to split");
		const [first, second] = split(amount, a, b);
		lines.push(`Split of ${show(amount)}: A gets ${show(first)}, B gets ${show(second)}`);
	}
	return lines.join("\n");
}
