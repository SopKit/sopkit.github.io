import {
	add,
	decimalText,
	divide,
	fractionText,
	gcdBig,
	mixedText,
	multiply,
	parseRational,
	subtract,
	type Rational,
} from "./rational";

export type FractionOperation = "Add" | "Subtract" | "Multiply" | "Divide";

const SIGN: Record<FractionOperation, string> = { Add: "+", Subtract: "−", Multiply: "×", Divide: "÷" };

const bracket = (value: Rational) => (value.n < 0n ? `(${fractionText(value)})` : fractionText(value));
const overOne = (value: Rational) => `${value.n}/${value.d}`.replace("-", "−");

export function fractionResult(first: string, operation: FractionOperation, second: string) {
	const a = parseRational(first, "the first fraction");
	const b = parseRational(second, "the second fraction");
	if (operation === "Divide" && b.n === 0n) throw new Error("Division by zero has no answer. Change the second fraction.");
	const value = { Add: add, Subtract: subtract, Multiply: multiply, Divide: divide }[operation](a, b);
	return { a, b, value };
}

function working(a: Rational, b: Rational, operation: FractionOperation): string[] {
	let top: bigint;
	let bottom: bigint;
	const steps: string[] = [];
	if (operation === "Add" || operation === "Subtract") {
		bottom = (a.d * b.d) / gcdBig(a.d, b.d);
		const left = a.n * (bottom / a.d);
		const right = b.n * (bottom / b.d);
		top = operation === "Add" ? left + right : left - right;
		if (a.d === b.d) steps.push(`Both fractions are already over ${bottom}.`);
		else {
			steps.push(`Lowest common denominator of ${a.d} and ${b.d}: ${bottom}`);
			steps.push(`${overOne(a)} = ${left}/${bottom} and ${overOne(b)} = ${right}/${bottom}`.replace(/-/g, "−"));
		}
		steps.push(`${left} ${SIGN[operation]} ${right < 0n ? `(${right})` : right} = ${top}, so the total is ${top}/${bottom}`.replace(/-/g, "−"));
	} else {
		const flipped = operation === "Divide" ? { n: b.n < 0n ? -b.d : b.d, d: b.n < 0n ? -b.n : b.n } : b;
		if (operation === "Divide") steps.push(`Turn the second fraction upside down and multiply: ${overOne(a)} × ${overOne(flipped)}`);
		top = a.n * flipped.n;
		bottom = a.d * flipped.d;
		steps.push(`Tops: ${a.n} × ${flipped.n} = ${top}. Bottoms: ${a.d} × ${flipped.d} = ${bottom}.`.replace(/-/g, "−"));
	}
	const common = gcdBig(top, bottom);
	if (top === 0n) steps.push("The top is 0, so the answer is 0.");
	else if (common > 1n) steps.push(`Divide top and bottom by ${common}: ${fractionText({ n: top / common, d: bottom / common })}`);
	else if (bottom > 1n) steps.push(`${top}/${bottom} has no common factor left, so it is in lowest terms.`.replace("-", "−"));
	return steps;
}

export function fractionReport(first: string, operation: FractionOperation, second: string): string {
	const { a, b, value } = fractionResult(first, operation, second);
	const mixed = mixedText(value);
	const decimal = decimalText(value);
	return [
		`${fractionText(a)} ${SIGN[operation]} ${bracket(b)} = ${fractionText(value)}`,
		...(mixed ? [`Mixed number: ${mixed}`] : []),
		...(value.d === 1n ? [] : [`Decimal: ${decimal.exact ? "" : "about "}${decimal.text}`]),
		"",
		"Working",
		...working(a, b, operation),
	].join("\n");
}
