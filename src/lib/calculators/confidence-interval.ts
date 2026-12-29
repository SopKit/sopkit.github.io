import { logGamma } from "./probability";

/** Upper-tail area of the standard normal curve, good to about 1e-15. */
function normalTail(z: number): number {
	const x = Math.abs(z) / Math.SQRT2;
	let result: number;
	if (x < 2.5) {
		// Power series of erf.
		let term = x;
		let total = x;
		for (let n = 1; n < 200; n++) {
			term *= (-x * x) / n;
			const add = term / (2 * n + 1);
			total += add;
			if (Math.abs(add) < 1e-18) break;
		}
		result = 0.5 - total / Math.sqrt(Math.PI);
	} else {
		// Continued fraction of erfc.
		let f = 0;
		for (let n = 80; n > 0; n--) f = n / 2 / (x + f);
		result = Math.exp(-x * x) / (Math.sqrt(Math.PI) * (x + f)) / 2;
	}
	return z >= 0 ? result : 1 - result;
}

/** Continued fraction for the incomplete beta function (modified Lentz). */
function betaFraction(x: number, a: number, b: number): number {
	const tiny = 1e-300;
	let c = 1;
	let d = 1 - ((a + b) * x) / (a + 1);
	d = 1 / (Math.abs(d) < tiny ? tiny : d);
	let h = d;
	for (let m = 1; m <= 5000; m++) {
		for (const numerator of [(m * (b - m) * x) / ((a + 2 * m - 1) * (a + 2 * m)), (-(a + m) * (a + b + m) * x) / ((a + 2 * m) * (a + 2 * m + 1))]) {
			d = 1 + numerator * d;
			c = 1 + numerator / c;
			d = 1 / (Math.abs(d) < tiny ? tiny : d);
			if (Math.abs(c) < tiny) c = tiny;
			h *= d * c;
		}
		if (Math.abs(d * c - 1) < 1e-15) break;
	}
	return h;
}

function incompleteBeta(x: number, a: number, b: number): number {
	if (x <= 0) return 0;
	if (x >= 1) return 1;
	const front = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log1p(-x));
	return x < (a + 1) / (a + b + 2) ? (front * betaFraction(x, a, b)) / a : 1 - (front * betaFraction(1 - x, b, a)) / b;
}

const tTail = (t: number, df: number) => incompleteBeta(df / (df + t * t), df / 2, 0.5) / 2;

/** Finds the point whose upper tail has the wanted area. */
function solveTail(tail: (x: number) => number, area: number): number {
	let low = 0;
	let high = 1;
	while (tail(high) > area && high < 1e12) high *= 2;
	for (let i = 0; i < 200 && high - low > 1e-13 * high; i++) {
		const middle = (low + high) / 2;
		if (tail(middle) > area) low = middle;
		else high = middle;
	}
	return (low + high) / 2;
}

/** z such that the middle `level` of a normal curve lies within ±z: 0.95 gives 1.95996. */
export const zCritical = (level: number) => solveTail(normalTail, (1 - level) / 2);

/** t such that the middle `level` of a t curve with df degrees of freedom lies within ±t. */
export const tCritical = (level: number, df: number) => (df > 1e6 ? zCritical(level) : solveTail((x) => tTail(x, df), (1 - level) / 2));

export interface Interval {
	low: number;
	high: number;
	margin: number;
	critical: number;
	standardError: number;
}

export function meanInterval(mean: number, sd: number, n: number, level: number, method: "t" | "z"): Interval {
	const standardError = sd / Math.sqrt(n);
	const critical = method === "t" ? tCritical(level, n - 1) : zCritical(level);
	const margin = critical * standardError;
	return { low: mean - margin, high: mean + margin, margin, critical, standardError };
}

/** Wilson score interval: stays inside 0 to 1 and works for small samples. */
export function wilsonInterval(successes: number, n: number, level: number): Interval {
	const z = zCritical(level);
	const p = successes / n;
	const base = 1 + (z * z) / n;
	const centre = (p + (z * z) / (2 * n)) / base;
	const margin = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / base;
	return { low: successes === 0 ? 0 : centre - margin, high: successes === n ? 1 : centre + margin, margin, critical: z, standardError: margin / z };
}

/** Textbook interval p ± z√(p(1 − p)/n), also called the Wald interval. */
export function waldInterval(successes: number, n: number, level: number): Interval {
	const z = zCritical(level);
	const p = successes / n;
	const standardError = Math.sqrt((p * (1 - p)) / n);
	const margin = z * standardError;
	return { low: p - margin, high: p + margin, margin, critical: z, standardError };
}

/** Smallest sample that reaches a wanted margin of error. With t it is larger, because t itself depends on the size. */
export function sampleSizeForMean(sd: number, margin: number, level: number, method: "t" | "z" = "z"): number {
	let n = Math.ceil(((zCritical(level) * sd) / margin) ** 2 - 1e-9);
	if (method === "z") return n;
	n = Math.max(2, n);
	while ((tCritical(level, n - 1) * sd) / Math.sqrt(n) > margin * (1 + 1e-12)) n++;
	return n;
}
