/**
 * Coin flips from cryptographic random bytes, plus the running statistics and
 * best-of-N rules used by the Coin Flip tool. Pure apart from the default
 * random source; unit-tested in tests/unit/coin-flip.test.ts.
 */

/** 0 is the first side ("Heads" unless renamed), 1 is the second. */
export type Side = 0 | 1;

export const MAX_COINS = 1000;
/** Flips kept for the history list; totals keep counting past this. */
export const HISTORY_LIMIT = 10_000;

export type FillRandom = (bytes: Uint8Array<ArrayBuffer>) => void;

const fillFromCrypto: FillRandom = (bytes) => {
	globalThis.crypto.getRandomValues(bytes);
};

/**
 * One random bit per coin. A byte holds exactly eight fair bits, so each bit is
 * used directly and there is no remainder step that could favour a side.
 */
export function flipCoins(count: number, fill: FillRandom = fillFromCrypto): Side[] {
	const n = Math.min(MAX_COINS, Math.max(0, Math.floor(count)));
	const bytes = new Uint8Array(Math.ceil(n / 8));
	if (bytes.length > 0) fill(bytes);
	return Array.from({ length: n }, (_, i) => ((bytes[i >> 3] >> (i & 7)) & 1) as Side);
}

/** Reads the "coins at once" field; returns a message for anything unusable. */
export function parseCoinCount(value: string): { count: number } | { error: string } {
	const trimmed = value.trim();
	if (!/^\d+$/.test(trimmed)) return { error: `Enter a whole number of coins from 1 to ${MAX_COINS.toLocaleString("en-US")}.` };
	const count = Number(trimmed);
	if (count < 1 || count > MAX_COINS) return { error: `Enter between 1 and ${MAX_COINS.toLocaleString("en-US")} coins.` };
	return { count };
}

export interface FlipStats {
	total: number;
	counts: [number, number];
	/** The run that is still going. */
	current: { side: Side; length: number } | null;
	/** The longest run so far; the earlier one wins a tie. */
	longest: { side: Side; length: number } | null;
}

export const EMPTY_STATS: FlipStats = { total: 0, counts: [0, 0], current: null, longest: null };

export function addFlips(stats: FlipStats, flips: readonly Side[]): FlipStats {
	const counts: [number, number] = [stats.counts[0], stats.counts[1]];
	let { current, longest } = stats;
	for (const side of flips) {
		counts[side]++;
		current = current && current.side === side ? { side, length: current.length + 1 } : { side, length: 1 };
		if (!longest || current.length > longest.length) longest = current;
	}
	return { total: stats.total + flips.length, counts, current, longest };
}

export type BestOf = 3 | 5 | 7;

export interface SeriesStatus {
	score: [number, number];
	/** Wins needed to take the series. */
	target: number;
	winner: Side | null;
}

export function seriesStatus(flips: readonly Side[], bestOf: BestOf): SeriesStatus {
	const target = (bestOf + 1) / 2;
	const score: [number, number] = [0, 0];
	let winner: Side | null = null;
	for (const side of flips) {
		if (winner !== null) break;
		score[side]++;
		if (score[side] === target) winner = side;
	}
	return { score, target, winner };
}

export interface Labels {
	a: string;
	b: string;
}

export const MAX_LABEL = 20;

/** Trims side names, falls back to Heads/Tails, and rejects two equal names. */
export function resolveLabels(rawA: string, rawB: string): { labels: Labels; error: string | null } {
	const tidy = (v: string) => v.replace(/\s+/g, " ").trim().slice(0, MAX_LABEL);
	const labels = { a: tidy(rawA) || "Heads", b: tidy(rawB) || "Tails" };
	const same = labels.a.toLocaleLowerCase() === labels.b.toLocaleLowerCase();
	return { labels, error: same ? "Give the two sides different names so the result is clear." : null };
}

export function percent(part: number, total: number): string {
	if (total === 0) return "0%";
	return `${((part / total) * 100).toFixed(1)}%`;
}

/** Plain-text history for the clipboard: a summary line, then every flip in order. */
export function historyText(stats: FlipStats, flips: readonly Side[], labels: Labels): string {
	const names = [labels.a, labels.b];
	const lines = [
		`${stats.total} flips: ${stats.counts[0]} ${labels.a} (${percent(stats.counts[0], stats.total)}), ${stats.counts[1]} ${labels.b} (${percent(stats.counts[1], stats.total)})`,
	];
	if (stats.longest) lines.push(`Longest streak: ${stats.longest.length} ${names[stats.longest.side]}`);
	if (flips.length < stats.total) lines.push(`Latest ${flips.length} flips:`);
	lines.push(flips.map((f) => names[f]).join(", "));
	return lines.join("\n");
}
