import { tryParseRational, toNumber } from "./rational";

/** Reads 0.25, 25% or 1/4 as a probability. Null when it is not between 0 and 1. */
export function parseProbability(raw: string): number | null {
	const text = raw.trim();
	const percent = text.endsWith("%");
	let value: number;
	try {
		const parsed = tryParseRational(percent ? text.slice(0, -1) : text);
		if (!parsed) return null;
		value = toNumber(parsed) / (percent ? 100 : 1);
	} catch {
		return null;
	}
	return value >= 0 && value <= 1 ? value : null;
}

export function parseCount(raw: string): number | null {
	const text = raw.trim().replace(/,(?=\d{3}\b)/g, "");
	return /^\d+$/.test(text) && Number(text) <= Number.MAX_SAFE_INTEGER ? Number(text) : null;
}

export type Relation = "independent" | "exclusive";

export function twoEvents(a: number, b: number, relation: Relation) {
	const both = relation === "independent" ? a * b : 0;
	// 1 − (1−a)(1−b) keeps its accuracy when both chances are tiny.
	const either = relation === "independent" ? a + b - a * b : a + b;
	return { both, either, neither: Math.max(0, 1 - either), exactlyOne: either - both, onlyA: a - both, onlyB: b - both };
}

const LANCZOS = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];

export function logGamma(x: number): number {
	if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - logGamma(1 - x);
	const z = x - 1;
	let series = LANCZOS[0];
	for (let i = 1; i < 9; i++) series += LANCZOS[i] / (z + i);
	const t = z + 7.5;
	return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(series);
}

/** P(X = k) for a binomial variable. */
export function binomialPmf(n: number, k: number, p: number): number {
	if (k < 0 || k > n) return 0;
	if (p === 0) return k === 0 ? 1 : 0;
	if (p === 1) return k === n ? 1 : 0;
	const r = Math.min(k, n - k);
	if (r <= 60) {
		// Exact products for the usual sizes, scaled as we go so nothing overflows.
		let log = k * Math.log(p) + (n - k) * Math.log1p(-p);
		let ways = 1;
		for (let i = 1; i <= r; i++) {
			ways *= (n - r + i) / i;
			if (ways > 1e200) {
				log += Math.log(ways);
				ways = 1;
			}
		}
		return ways * Math.exp(log);
	}
	return Math.exp(logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1) + k * Math.log(p) + (n - k) * Math.log1p(-p));
}

export const MAX_TRIALS = 100_000;

export function binomial(n: number, k: number, p: number) {
	const exactly = binomialPmf(n, k, p);
	let below = 0;
	let above = 0;
	for (let i = 0; i < k; i++) below += binomialPmf(n, i, p);
	for (let i = n; i > k; i--) above += binomialPmf(n, i, p);
	const cap = (x: number) => Math.min(1, x);
	return {
		exactly,
		atLeast: cap(above + exactly),
		atMost: cap(below + exactly),
		moreThan: cap(above),
		lessThan: cap(below),
		mean: n * p,
		deviation: Math.sqrt(n * p * (1 - p)),
	};
}

/** 0.246094 is shown as 24.6094%, very small chances as a power of ten. */
export function percentText(p: number): string {
	if (p === 0) return "0%";
	if (p === 1) return "100%";
	const percent = p * 100;
	if (percent < 0.0001) return `${percent.toExponential(3).replace(/e([+-]?)(\d+)/, (_, s, d) => ` × 10^${s === "-" ? "−" : ""}${d}`)}%`;
	if (percent > 99.9999) return "over 99.9999%";
	return `${Number(percent.toPrecision(6))}%`;
}

export function decimalProbability(p: number): string {
	if (p !== 0 && p < 1e-6) return p.toExponential(4).replace(/e([+-]?)(\d+)/, (_, s, d) => ` × 10^${s === "-" ? "−" : ""}${d}`);
	if (p < 1 && p > 0.999999) return "over 0.999999";
	return String(Number(p.toPrecision(6)));
}

/** "1 in 13" when that is exact, otherwise "about 1 in 4.063" */
export function oneIn(p: number): string {
	if (p <= 0) return "never";
	const n = 1 / p;
	const whole = Math.round(n);
	if (whole < 1e12 && Math.abs(n - whole) < whole * 1e-12) return `1 in ${whole.toLocaleString("en-US")}`;
	return `about 1 in ${n >= 1e15 ? n.toExponential(3).replace(/e\+?(\d+)/, " × 10^$1") : Number(n.toPrecision(n >= 1000 ? 6 : 4)).toLocaleString("en-US", { maximumFractionDigits: 3 })}`;
}

export function gcd(a: number, b: number): number {
	return b === 0 ? a : gcd(b, a % b);
}
