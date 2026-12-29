import {
	absBig,
	decimalText,
	divide,
	fractionText,
	gcdBig,
	multiply,
	negate,
	parseRational,
	rational,
	sqrtBig,
	subtract,
	type DecimalText,
	type Rational,
} from "./rational";

const ROOT_DIGITS = 12;

/** Splits n into square² × rest. Trial division only, so huge values keep part of the square. */
export function splitSquare(value: bigint): [bigint, bigint] {
	const whole = sqrtBig(value);
	if (whole * whole === value) return [whole, 1n];
	let square = 1n;
	let rest = value;
	for (let p = 2n; p <= 5000n && p * p <= rest; p++) {
		while (rest % (p * p) === 0n) {
			rest /= p * p;
			square *= p;
		}
	}
	const tail = sqrtBig(rest);
	return tail * tail === rest ? [square * tail, 1n] : [square, rest];
}

const signed = (text: string) => (text.startsWith("−") ? `− ${text.slice(1)}` : `+ ${text}`);
const dec = (value: Rational) => decimalText(value, ROOT_DIGITS, 14);
/** Short values stay exact; unwieldy ones are shown as a decimal. */
const compact = (value: Rational) => (fractionText(value).length <= 24 ? fractionText(value) : dec(value).text);

/** "x² − 5x + 6" */
function polynomial(a: Rational, b: Rational, c: Rational): string {
	// Decimals stay decimals here, thirds and the like stay fractions.
	const show = (value: Rational) => (dec(value).exact ? dec(value).text : compact(value));
	const coefficient = (value: Rational, unit: string) => {
		const text = show(value);
		if (text === "1") return unit;
		if (text === "−1") return `−${unit}`;
		return /^−?[\d.]+$/.test(text) ? `${text}${unit}` : text.startsWith("−") ? `−(${text.slice(1)})${unit}` : `(${text})${unit}`;
	};
	let out = coefficient(a, "x²");
	if (b.n !== 0n) out += ` ${signed(coefficient(b, "x"))}`;
	if (c.n !== 0n) out += ` ${signed(show(c))}`;
	return out;
}

export interface QuadraticSolution {
	discriminant: Rational;
	kind: "two" | "one" | "complex";
	/** Real roots in ascending order, or [real part, imaginary part]. */
	values: [DecimalText, DecimalText];
	exact: string;
	factored: string | null;
	vertex: [Rational, Rational];
}

export function solveQuadratic(a: Rational, b: Rational, c: Rational): QuadraticSolution {
	const discriminant = subtract(multiply(b, b), multiply(rational(4n), multiply(a, c)));
	// Same equation with whole coefficients and a positive leading term.
	const lcm = [a, b, c].reduce((acc, v) => (acc * v.d) / gcdBig(acc, v.d), 1n);
	let [A, B, C] = [a, b, c].map((v) => v.n * (lcm / v.d));
	const shared = gcdBig(gcdBig(A, B), C) * (A < 0n ? -1n : 1n);
	[A, B, C] = [A / shared, B / shared, C / shared];
	const D = B * B - 4n * A * C;
	const vertexX = divide(negate(b), multiply(rational(2n), a));
	const vertexY = subtract(c, divide(multiply(b, b), multiply(rational(4n), a)));
	const [square, rest] = D === 0n ? [0n, 1n] : splitSquare(absBig(D));

	// Decimal roots come from an integer square root with 60 spare digits, so
	// nearly equal terms such as −B + √D do not lose their accuracy.
	const scale = 10n ** BigInt(60 + String(absBig(B)).length);
	const rootD = rational(sqrtBig(absBig(D) * scale * scale), scale);
	const twoA = rational(2n * A);

	const kind = D > 0n ? "two" : D === 0n ? "one" : "complex";
	let exact: string;
	let values: [DecimalText, DecimalText];
	let factored: string | null = null;

	if (rest === 1n && D >= 0n) {
		const low = rational(-B - square, 2n * A);
		const high = rational(-B + square, 2n * A);
		exact = kind === "one" ? `x = ${fractionText(low)}` : `x = ${fractionText(low)} or x = ${fractionText(high)}`;
		values = [dec(low), dec(high)];
		const bracket = (root: Rational) => {
			const x = root.d === 1n ? "x" : `${root.d}x`;
			return root.n === 0n ? x : `(${x} ${signed(fractionText(rational(-root.n)))})`;
		};
		const lead = divide(a, rational(low.d * high.d));
		const leadText = fractionText(lead);
		const front = leadText === "1" ? "" : leadText === "−1" ? "−" : lead.d === 1n ? leadText : `(${leadText})`;
		factored =
			front + (kind === "one" ? (low.n === 0n ? "x²" : `${bracket(low)}²`) : [low, high].sort((p) => (p.n === 0n ? -1 : 0)).map(bracket).join(""));
	} else {
		const g = gcdBig(gcdBig(B, square), 2n * A);
		const [top, part, bottom] = [-B / g, square / g, (2n * A) / g];
		const term = `${part === 1n ? "" : part}${kind === "complex" ? "i" : ""}${rest === 1n ? "" : `√${rest}`}`;
		const upper = top === 0n ? `±${term}` : `${String(top).replace("-", "−")} ± ${term}`;
		exact = `x = ${bottom === 1n ? upper : top === 0n ? `±${term}/${bottom}` : `(${upper})/${bottom}`}`;
		if (kind === "complex") {
			values = [dec(rational(-B, 2n * A)), dec(divide(rootD, twoA))];
		} else {
			const minusB = rational(-B);
			const low = divide(subtract(minusB, rootD), twoA);
			const high = divide(subtract(minusB, negate(rootD)), twoA);
			values = [dec(low), dec(high)];
		}
	}
	return { discriminant, kind, values, exact, factored, vertex: [vertexX, vertexY] };
}

export function quadraticReport(rawA: string, rawB: string, rawC: string): string {
	const a = parseRational(rawA, "coefficient a");
	const b = parseRational(rawB, "coefficient b");
	const c = parseRational(rawC, "coefficient c");
	if (a.n === 0n) {
		if (b.n === 0n) {
			throw new Error(
				c.n === 0n
					? "With a, b and c all 0 the equation is 0 = 0, which every x satisfies. Enter a value for a."
					: "With a and b both 0 there is no x left in the equation, so there is nothing to solve. Enter a value for a.",
			);
		}
		const root = divide(negate(c), b);
		const decimal = decimalText(root, ROOT_DIGITS, 14);
		return [
			"With a = 0 this is a linear equation, not a quadratic.",
			`x = −c ÷ b = ${fractionText(root)}${root.d === 1n ? "" : ` (${decimal.exact ? "" : "about "}${decimal.text})`}`,
		].join("\n");
	}
	const s = solveQuadratic(a, b, c);
	const [first, second] = s.values;
	const equals = (value: DecimalText) => (value.exact ? "=" : "≈");
	const numeric =
		s.kind === "complex"
			? [`x ${first.exact && second.exact ? "=" : "≈"} ${first.text === "0" ? "" : `${first.text} `}± ${second.text === "1" ? "" : second.text}i`]
			: s.kind === "one"
				? [`x ${equals(first)} ${first.text}`]
				: [`x₁ ${equals(first)} ${first.text}`, `x₂ ${equals(second)} ${second.text}`];
	const meaning = {
		two: "positive, so there are two real roots",
		one: "zero, so there is one repeated root",
		complex: "negative, so the roots are complex and the graph never meets the x-axis",
	}[s.kind];
	return [
		`${polynomial(a, b, c)} = 0`,
		"",
		...(s.exact.length <= 90 ? [`Exact: ${s.exact}`] : []),
		`Decimal: ${numeric.join(", ")}`,
		"",
		`Discriminant b² − 4ac = ${dec(s.discriminant).text} (${meaning})`,
		...(s.factored && s.factored.length <= 90 ? [`Factored form: ${s.factored} = 0`] : []),
		`Vertex: (${compact(s.vertex[0])}, ${compact(s.vertex[1])}), the ${a.n > 0n ? "lowest" : "highest"} point of the curve`,
		`Sum of roots −b/a = ${compact(divide(negate(b), a))}, product c/a = ${compact(divide(c, a))}`,
	].join("\n");
}
