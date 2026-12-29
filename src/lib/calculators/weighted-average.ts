// Weighted mean of value and weight pairs.

export interface WeightedPair {
	value: number;
	weight: number;
}

export interface WeightedMean {
	mean: number;
	/** Sum of value x weight. */
	products: number;
	weights: number;
	/** Mean of the values with every weight equal. */
	plain: number;
	count: number;
}

const clean = (n: number) => Number(n.toPrecision(12));

export function weightedMean(pairs: readonly WeightedPair[]): WeightedMean | null {
	const weights = clean(pairs.reduce((sum, p) => sum + p.weight, 0));
	if (pairs.length === 0 || !(weights > 0)) return null;
	const products = clean(pairs.reduce((sum, p) => sum + p.value * p.weight, 0));
	return {
		mean: clean(products / weights),
		products,
		weights,
		plain: clean(pairs.reduce((sum, p) => sum + p.value, 0) / pairs.length),
		count: pairs.length,
	};
}

export interface PairReading {
	pairs: WeightedPair[];
	error: string | null;
}

const read = (text: string) => (/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(text) ? Number(text) : Number.NaN);

/** One pair per line: "85 20", "85, 20" or a tab from a spreadsheet. A percent sign is ignored. */
export function readPairs(text: string): PairReading {
	const pairs: WeightedPair[] = [];
	for (const [index, raw] of text.split(/\r?\n/).entries()) {
		const line = raw.trim();
		if (line === "") continue;
		const parts = line.split(/[\s,;]+/).filter(Boolean).map((p) => p.replace(/%$/, ""));
		if (parts.length !== 2) return { pairs: [], error: `Line ${index + 1}: write one value and one weight, such as 85 20. Leave thousands commas out.` };
		const value = read(parts[0]);
		const weight = read(parts[1]);
		if (!Number.isFinite(value) || !Number.isFinite(weight)) return { pairs: [], error: `Line ${index + 1}: “${line.slice(0, 40)}” is not two numbers.` };
		if (weight < 0) return { pairs: [], error: `Line ${index + 1}: a weight cannot be negative.` };
		pairs.push({ value, weight });
	}
	if (pairs.length === 0) return { pairs, error: "Enter at least one value and its weight." };
	if (!pairs.some((p) => p.weight > 0)) return { pairs: [], error: "At least one weight has to be above 0." };
	return { pairs, error: null };
}
