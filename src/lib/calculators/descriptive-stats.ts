/** Mean, spread and working for a pasted list of numbers. */

export function parseNumberList(raw: string): number[] {
	const tokens = String(raw ?? "").replace(/[−–]/g, "-").split(/[\s,;]+/).filter(Boolean);
	if (!tokens.length) throw new Error("Enter some numbers separated by commas, spaces or new lines.");
	const bad = tokens.filter((t) => !/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t) || !Number.isFinite(Number(t)));
	if (bad.length) {
		const names = bad.slice(0, 3).map((t) => `“${t.slice(0, 20)}”`).join(", ");
		throw new Error(`${names}${bad.length > 3 ? ` and ${bad.length - 3} more` : ""} could not be read as ${bad.length === 1 ? "a number" : "numbers"}. Remove units, currency signs and labels.`);
	}
	return tokens.map(Number);
}

/** Neumaier summation: keeps the small terms that a plain loop would drop. */
export function sum(values: number[]): number {
	let total = 0;
	let lost = 0;
	for (const v of values) {
		const next = total + v;
		lost += Math.abs(total) >= Math.abs(v) ? total - next + v : v - next + total;
		total = next;
	}
	return total + lost;
}

export interface Spread {
	count: number;
	sum: number;
	mean: number;
	squares: number;
	populationVariance: number;
	/** null for a single value: the sample formula divides by n − 1. */
	sampleVariance: number | null;
}

export function spread(values: number[]): Spread {
	const count = values.length;
	const total = sum(values);
	const mean = total / count;
	const deviations = values.map((v) => v - mean);
	// The second term removes what is left of the rounding error in the mean.
	const squares = Math.max(0, sum(deviations.map((d) => d * d)) - sum(deviations) ** 2 / count);
	return { count, sum: total, mean, squares, populationVariance: squares / count, sampleVariance: count > 1 ? squares / (count - 1) : null };
}

export function show(value: number, digits = 10): string {
	if (value === 0) return "0";
	const size = Math.abs(value);
	if (size >= 1e15 || size < 1e-7) {
		const [c, e] = value.toExponential(digits - 1).split("e");
		return `${c.includes(".") ? c.replace(/\.?0+$/, "") : c} × 10^${Number(e)}`.replace(/-/g, "−");
	}
	return String(Number(value.toPrecision(digits))).replace("-", "−");
}

export function deviationReport(raw: string): { name: string; text: string }[] {
	const values = parseNumberList(raw);
	const s = spread(values);
	const sample = s.sampleVariance;
	const results = [
		{
			name: "Standard deviation",
			text: [
				sample === null ? "Sample (s, n − 1): needs at least two numbers" : `Sample (s, n − 1): ${show(Math.sqrt(sample))}`,
				`Population (σ, n): ${show(Math.sqrt(s.populationVariance))}`,
			].join("\n"),
		},
		{
			name: "Other figures",
			text: [
				`Count: ${s.count}`,
				`Mean: ${show(s.mean)}`,
				`Sum: ${show(s.sum)}`,
				...(sample === null ? [] : [`Sample variance: ${show(sample)}`]),
				`Population variance: ${show(s.populationVariance)}`,
				...(sample === null ? [] : [`Standard error of the mean: ${show(Math.sqrt(sample / s.count))}`]),
				...(sample === null || s.mean === 0 ? [] : [`Coefficient of variation: ${show((Math.sqrt(sample) / Math.abs(s.mean)) * 100, 4)}%`]),
			].join("\n"),
		},
	];
	if (values.length > 1 && values.length <= 30) {
		results.push({
			name: "Working",
			text: [
				`Mean = ${show(s.sum)} ÷ ${s.count} = ${show(s.mean)}`,
				...values.map((v) => {
					const square = (v - s.mean) ** 2;
					return `(${show(v)} − ${show(s.mean).replace(/^(−.*)$/, "($1)")})² = ${show(square < s.squares * 1e-20 ? 0 : square, 6)}`;
				}),
				`Sum of squares = ${show(s.squares, 6)}`,
				`Sample: √(${show(s.squares, 6)} ÷ ${s.count - 1}) = ${show(Math.sqrt(sample ?? 0), 6)}`,
				`Population: √(${show(s.squares, 6)} ÷ ${s.count}) = ${show(Math.sqrt(s.populationVariance), 6)}`,
			].join("\n"),
		});
	}
	return results;
}
