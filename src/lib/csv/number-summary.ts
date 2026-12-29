/** Quartiles, percentiles, mode and outliers for a list of numbers. */
import { spread } from "@/lib/calculators/descriptive-stats";

export type PercentileMethod = "inclusive" | "exclusive" | "nearest";

export const METHODS: Record<string, PercentileMethod> = {
	"Inclusive, as PERCENTILE.INC": "inclusive",
	"Exclusive, as PERCENTILE.EXC": "exclusive",
	"Nearest rank": "nearest",
};

/** `sorted` runs from small to large. Null when the exclusive method has no answer for so few values. */
export function percentileOf(sorted: readonly number[], percent: number, method: PercentileMethod = "inclusive"): number | null {
	const count = sorted.length;
	if (!count) return null;
	const share = percent / 100;
	if (method === "nearest") return sorted[Math.max(0, Math.ceil(share * count - 1e-9) - 1)];
	const rank = method === "inclusive" ? share * (count - 1) : share * (count + 1) - 1;
	if (rank < -1e-9 || rank > count - 1 + 1e-9) return null;
	const low = Math.min(count - 1, Math.max(0, Math.floor(rank + 1e-9)));
	const part = Math.max(0, rank - low);
	return part < 1e-9 || low + 1 >= count ? sorted[low] : sorted[low] + (sorted[low + 1] - sorted[low]) * part;
}

/** Share of values below `value`, with ties counted half. */
export function percentileRank(sorted: readonly number[], value: number): number {
	let below = 0;
	let equal = 0;
	for (const item of sorted) {
		if (item < value) below++;
		else if (item === value) equal++;
	}
	return ((below + equal / 2) / sorted.length) * 100;
}

export interface NumberSummary {
	sorted: number[];
	count: number;
	sum: number;
	mean: number;
	median: number;
	/** Most frequent values; empty when every value occurs once. */
	modes: number[];
	modeCount: number;
	min: number;
	max: number;
	q1: number;
	q3: number;
	iqr: number;
	sampleDeviation: number | null;
	populationDeviation: number;
	/** Further than 1.5 times the interquartile range outside the quartiles. */
	outliers: number[];
	fences: [number, number];
}

export function summarise(values: readonly number[]): NumberSummary {
	const sorted = [...values].sort((a, b) => a - b);
	const { sum, mean, sampleVariance, populationVariance } = spread(sorted);
	const counts = new Map<number, number>();
	for (const value of sorted) counts.set(value, (counts.get(value) ?? 0) + 1);
	let modeCount = 0;
	for (const times of counts.values()) modeCount = Math.max(modeCount, times);
	const q1 = percentileOf(sorted, 25) ?? 0;
	const q3 = percentileOf(sorted, 75) ?? 0;
	const iqr = q3 - q1;
	const fences: [number, number] = [q1 - 1.5 * iqr, q3 + 1.5 * iqr];
	return {
		sorted,
		count: sorted.length,
		sum,
		mean,
		median: percentileOf(sorted, 50) ?? 0,
		modes: modeCount > 1 ? [...counts].filter(([, times]) => times === modeCount).map(([value]) => value) : [],
		modeCount,
		min: sorted[0],
		max: sorted[sorted.length - 1],
		q1,
		q3,
		iqr,
		sampleDeviation: sampleVariance === null ? null : Math.sqrt(sampleVariance),
		populationDeviation: Math.sqrt(populationVariance),
		outliers: sorted.filter((value) => value < fences[0] || value > fences[1]),
		fences,
	};
}
