/**
 * Exact probabilities for fair coin flips. Counts are done with BigInt so the
 * figures quoted on the Coin Flip page are exact until the final division.
 */

function ratio(part: bigint, whole: bigint): number {
	// 15 significant decimals are plenty for display and keep both operands safe.
	const scale = 10n ** 18n;
	return Number((part * scale) / whole) / 1e18;
}

/** Chance that `n` flips all land on one named side: 1 in 2^n. */
export function chanceAllSame(n: number): number {
	return 1 / 2 ** n;
}

/** Number of ways to choose k items from n. */
export function choose(n: number, k: number): bigint {
	if (k < 0 || k > n) return 0n;
	let out = 1n;
	for (let i = 1; i <= Math.min(k, n - k); i++) out = (out * BigInt(n - i + 1)) / BigInt(i);
	return out;
}

/** Chance of exactly `k` heads in `n` fair flips. */
export function chanceExactly(n: number, k: number): number {
	return ratio(choose(n, k), 1n << BigInt(n));
}

/**
 * Chance that `n` fair flips contain a run of at least `k` heads somewhere.
 * Counts the sequences with no such run, state by state (state = heads in a
 * row so far), and subtracts from all 2^n.
 */
export function chanceOfRun(n: number, k: number): number {
	if (k <= 0) return 1;
	if (k > n) return 0;
	let ways: bigint[] = Array.from({ length: k }, (_, i) => (i === 0 ? 1n : 0n));
	for (let flip = 0; flip < n; flip++) {
		const sum = ways.reduce((a, b) => a + b, 0n);
		ways = [sum, ...ways.slice(0, k - 1)];
	}
	const none = ways.reduce((a, b) => a + b, 0n);
	const all = 1n << BigInt(n);
	return ratio(all - none, all);
}

/**
 * Chance of a run of at least `k` of either side. A run of k equal flips is a
 * run of k-1 "same as the one before" results among the n-1 comparisons, and
 * each comparison is itself a fair 50/50 event.
 */
export function chanceOfRunEitherSide(n: number, k: number): number {
	if (n < 1) return 0;
	if (k <= 1) return 1;
	return chanceOfRun(n - 1, k - 1);
}

/**
 * Smallest range centred on half that holds at least `coverage` of the
 * outcomes of `n` fair flips, as inclusive counts of one side.
 */
export function typicalRange(n: number, coverage = 0.95): { low: number; high: number } {
	if (n <= 0) return { low: 0, high: 0 };
	const half = Math.floor(n / 2);
	// Log of the central probability, then neighbours by the ratio (k)/(n-k+1).
	let logP = -n * Math.LN2;
	for (let i = 1; i <= half; i++) logP += Math.log((n - half + i) / i);
	let p = Math.exp(logP);
	let low = half;
	let sum = n % 2 === 0 ? p : 2 * p;
	while (sum < coverage && low > 0) {
		p *= low / (n - low + 1);
		low--;
		sum += 2 * p;
	}
	return { low, high: n - low };
}
