/**
 * @file src/lib/image/histogram.ts
 * @description Counts how often each channel value occurs. Pure; tested in
 * tests/unit/image-histogram.test.ts.
 */

export interface Histogram {
	red: number[];
	green: number[];
	blue: number[];
	alpha: number[];
	/** Perceived lightness: .2126 R + .7152 G + .0722 B of the stored values, rounded. */
	brightness: number[];
	/** Pixels counted in every channel but alpha. */
	included: number;
	total: number;
}

export function countValues(data: ArrayLike<number>, includeTransparent = false): Histogram {
	const bins = () => new Array<number>(256).fill(0);
	const result: Histogram = { red: bins(), green: bins(), blue: bins(), alpha: bins(), brightness: bins(), included: 0, total: data.length / 4 };
	for (let i = 0; i < data.length; i += 4) {
		const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
		result.alpha[a]++;
		if (a === 0 && !includeTransparent) continue;
		result.red[r]++;
		result.green[g]++;
		result.blue[b]++;
		result.brightness[Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b)]++;
		result.included++;
	}
	return result;
}

export interface ChannelSummary {
	mean: number;
	median: number;
	low: number;
	high: number;
}

/** Null when nothing was counted. The median is the value of the middle pixel; with an even count, the lower of the two. */
export function summarize(bins: readonly number[]): ChannelSummary | null {
	const count = bins.reduce((sum, value) => sum + value, 0);
	if (!count) return null;
	const mean = bins.reduce((sum, value, index) => sum + value * index, 0) / count;
	let running = 0;
	const median = bins.findIndex((value) => (running += value) >= count / 2);
	const low = bins.findIndex((value) => value > 0);
	let high = 255;
	while (bins[high] === 0) high--;
	return { mean, median, low, high };
}

export function histogramCsv(histogram: Histogram): string {
	const rows = ["value,red,green,blue,alpha,brightness"];
	for (let value = 0; value < 256; value++) {
		rows.push(
			[value, histogram.red[value], histogram.green[value], histogram.blue[value], histogram.alpha[value], histogram.brightness[value]].join(","),
		);
	}
	return `${rows.join("\n")}\n`;
}

const percent = (part: number, total: number): string => `${total ? ((100 * part) / total).toFixed(1) : "0.0"}%`;

export function describeHistogram(histogram: Histogram, width: number, height: number): string {
	const lines = [`${width} × ${height} pixels, ${histogram.included.toLocaleString("en-US")} counted`];
	const skipped = histogram.total - histogram.included;
	if (skipped) lines.push(`${skipped.toLocaleString("en-US")} fully transparent pixels were left out of the color counts`);
	for (const [label, bins] of [
		["Brightness", histogram.brightness],
		["Red", histogram.red],
		["Green", histogram.green],
		["Blue", histogram.blue],
	] as const) {
		const facts = summarize(bins);
		if (facts) lines.push(`${label}: average ${facts.mean.toFixed(1)}, middle ${facts.median}, from ${facts.low} to ${facts.high}`);
	}
	if (histogram.included) {
		lines.push(`Pure black (0): ${percent(histogram.brightness[0], histogram.included)} of the pixels`);
		lines.push(`Pure white (255): ${percent(histogram.brightness[255], histogram.included)} of the pixels`);
	}
	return lines.join("\n");
}
