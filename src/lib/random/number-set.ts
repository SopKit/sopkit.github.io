/**
 * The draw behind the Random Number Generator. A range with decimals is turned
 * into a grid of whole numbers first (0 to 1 with one decimal is 0..10), so the
 * two ends are as likely as every value between them. Rounding a random
 * fraction instead would give each end half the chance.
 */
import { cryptoWords, randomBelow, sampleDistinct, type FillWords } from "./secure-int";

export type SortOrder = "none" | "asc" | "desc";
export type OutputFormat = "comma" | "newline" | "space" | "json" | "numbered";

export const MAX_COUNT = 10_000;
export const MAX_DECIMALS = 6;

export interface NumberRequest {
	min: string;
	max: string;
	count: string;
	decimals: string;
	unique: boolean;
	sort: SortOrder;
}

export type NumberDraw = { values: string[]; possible: number } | { error: string };

const DECIMAL = /^[+-]?(?:\d+\.?\d*|\.\d+)$/;
const nf = new Intl.NumberFormat("en-US");

/** Shifts the decimal point on the text itself, so 1.005 with 3 places is exactly 1005. */
function scale(raw: string, places: number): number {
	return Number(`${raw.trim()}e${places}`);
}

export function drawNumbers(request: NumberRequest, fill: FillWords = cryptoWords): NumberDraw {
	const min = request.min.trim();
	const max = request.max.trim();
	if (!DECIMAL.test(min)) return { error: "Enter a number in Minimum." };
	if (!DECIMAL.test(max)) return { error: "Enter a number in Maximum." };
	const count = Number(request.count);
	if (!/^\d+$/.test(request.count.trim()) || count < 1 || count > MAX_COUNT) {
		return { error: `Enter how many numbers you want, from 1 to ${nf.format(MAX_COUNT)}.` };
	}
	const places = Number(request.decimals);
	if (!/^\d+$/.test(request.decimals.trim()) || places > MAX_DECIMALS) {
		return { error: `Enter 0 to ${MAX_DECIMALS} decimal places.` };
	}
	if (Number(min) > Number(max)) return { error: "Minimum is larger than Maximum. Swap the two numbers." };

	const low = Math.ceil(scale(min, places));
	const high = Math.floor(scale(max, places));
	if (!Number.isSafeInteger(low) || !Number.isSafeInteger(high) || high - low + 1 > Number.MAX_SAFE_INTEGER) {
		return { error: "That range is too large to draw from fairly. Use fewer decimal places or smaller numbers." };
	}
	const possible = high - low + 1;
	if (possible < 1) {
		return { error: places === 0 ? "There is no whole number between Minimum and Maximum. Add decimal places or widen the range." : `No number with ${places} decimal places lies in that range.` };
	}
	if (request.unique && count > possible) {
		return { error: `Only ${nf.format(possible)} different ${possible === 1 ? "value fits" : "values fit"} that range, so ${nf.format(count)} without repeats is not possible. Lower the count or allow repeats.` };
	}
	const offsets = request.unique ? sampleDistinct(count, possible, fill) : Array.from({ length: count }, () => randomBelow(possible, fill));
	if (request.sort !== "none") offsets.sort((a, b) => (request.sort === "asc" ? a - b : b - a));
	const unit = 10 ** places;
	return { values: offsets.map((offset) => ((low + offset) / unit).toFixed(places)), possible };
}

export function formatNumbers(values: readonly string[], format: OutputFormat): string {
	switch (format) {
		case "newline":
			return values.join("\n");
		case "space":
			return values.join(" ");
		case "json":
			return `[${values.join(", ")}]`;
		case "numbered":
			return values.map((v, i) => `${i + 1}. ${v}`).join("\n");
		default:
			return values.join(", ");
	}
}

export interface NumberSummary {
	sum: string;
	mean: string;
	median: string;
	lowest: string;
	highest: string;
}

export function summarise(values: readonly string[]): NumberSummary | null {
	if (values.length === 0) return null;
	const sorted = values.map(Number).sort((a, b) => a - b);
	const mid = sorted.length >> 1;
	const show = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: MAX_DECIMALS });
	const sum = sorted.reduce((total, n) => total + n, 0);
	return {
		sum: show(sum),
		mean: show(sum / sorted.length),
		median: show(sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2),
		lowest: show(sorted[0]),
		highest: show(sorted[sorted.length - 1]),
	};
}
