import { absBig, decimalText, divide, magnitude, multiply, parseRational, rational, subtract, type Rational } from "./rational";

/** Up to four decimals, more for very small values. */
function four(value: Rational): string {
	return decimalText(value, Math.max(magnitude(value) + 5, 4), 12).text;
}

const plus = (value: Rational) => (value.n > 0n ? `+${four(value)}` : four(value));

/** (end − start) ÷ |start| × 100, exact. */
export function percentageChange(start: Rational, end: Rational): Rational {
	if (start.n === 0n) throw new Error("A percentage change from 0 is undefined, because it would mean dividing by 0. Give the plain difference instead, or pick another starting value.");
	return multiply(divide(subtract(end, start), { n: absBig(start.n), d: start.d }), rational(100n));
}

export function percentageChangeReport(rawStart: string, rawEnd: string): string {
	const start = parseRational(rawStart, "the starting value");
	const end = parseRational(rawEnd, "the ending value");
	const change = percentageChange(start, end);
	const difference = subtract(end, start);
	const wrap = (value: Rational) => (value.n < 0n ? `(${four(value)})` : four(value));
	const word = change.n > 0n ? "increase" : change.n < 0n ? "decrease" : "no change";
	const lines = [
		`Percentage change: ${plus(change)}%${change.n === 0n ? "" : ` (${word})`}`,
		`Difference: ${plus(difference)}`,
		`Working: (${four(end)} − ${wrap(start)}) ÷ ${four({ n: absBig(start.n), d: start.d })} × 100`,
	];
	if (start.n > 0n && end.n >= 0n) {
		const ratio = decimalText(divide(end, start), 6, 12);
		lines.push(`Multiplier: ${four(end)} ÷ ${four(start)} ${ratio.exact ? "=" : "≈"} ${ratio.text}`);
	}
	if (end.n > 0n && start.n > 0n && change.n !== 0n) lines.push(`To get back from ${four(end)} to ${four(start)}: ${plus(percentageChange(end, start))}%`);
	if (start.n < 0n) lines.push(`The starting value is below 0, so the difference is divided by its size, ${four({ n: absBig(start.n), d: start.d })}. Some textbooks leave this case undefined.`);
	return lines.join("\n");
}
