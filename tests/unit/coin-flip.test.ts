import { describe, expect, it } from "bun:test";
import {
	addFlips,
	EMPTY_STATS,
	flipCoins,
	historyText,
	parseCoinCount,
	percent,
	resolveLabels,
	seriesStatus,
	type Side,
} from "@/lib/random/coin-flip";
import { chanceAllSame, chanceExactly, chanceOfRun, chanceOfRunEitherSide, typicalRange } from "@/lib/random/coin-probability";

/** Every sequence of n flips, as bit masks. */
function bruteForce(n: number, test: (flips: Side[]) => boolean): number {
	let hits = 0;
	for (let mask = 0; mask < 2 ** n; mask++) {
		if (test(Array.from({ length: n }, (_, i) => ((mask >> i) & 1) as Side))) hits++;
	}
	return hits / 2 ** n;
}

const longestOf = (flips: Side[], side?: Side) => {
	let best = 0;
	let run = 0;
	flips.forEach((f, i) => {
		if (side !== undefined) run = f === side ? run + 1 : 0;
		else run = i > 0 && f === flips[i - 1] ? run + 1 : 1;
		best = Math.max(best, run);
	});
	return best;
};

describe("flipCoins", () => {
	it("uses every bit of each random byte exactly once", () => {
		const flips = flipCoins(16, (b) => b.set([0b10110010, 0xff]));
		expect(flips).toEqual([0, 1, 0, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
	});

	it("is exactly even over all 256 byte values, so there is no modulo bias", () => {
		let ones = 0;
		for (let v = 0; v < 256; v++) ones += flipCoins(8, (b) => b.fill(v)).reduce<number>((a, f) => a + f, 0);
		expect(ones).toBe(1024);
	});

	it("asks for only the bytes it needs and clamps the count", () => {
		const sizes: number[] = [];
		const spy = (b: Uint8Array) => void sizes.push(b.length);
		expect(flipCoins(1, spy)).toHaveLength(1);
		expect(flipCoins(9, spy)).toHaveLength(9);
		expect(flipCoins(5000, spy)).toHaveLength(1000);
		expect(flipCoins(0, spy)).toHaveLength(0);
		expect(sizes).toEqual([1, 2, 125]);
	});

	it("gives a plausible split from the real random source", () => {
		// 200,000 flips: a fair coin leaves 50% +/- 1% about once in 10^18 runs.
		let heads = 0;
		for (let i = 0; i < 200; i++) heads += flipCoins(1000).filter((f) => f === 0).length;
		expect(Math.abs(heads / 200_000 - 0.5)).toBeLessThan(0.01);
	});
});

describe("statistics", () => {
	it("tracks totals and the longest streak across batches", () => {
		let s = addFlips(EMPTY_STATS, [0, 0, 1]);
		s = addFlips(s, [1, 1, 1, 0]);
		expect(s.total).toBe(7);
		expect(s.counts).toEqual([3, 4]);
		expect(s.longest).toEqual({ side: 1, length: 4 });
		expect(s.current).toEqual({ side: 0, length: 1 });
	});

	it("keeps the earlier streak on a tie and does not mutate its input", () => {
		const first = addFlips(EMPTY_STATS, [0, 0]);
		expect(addFlips(first, [1, 1]).longest).toEqual({ side: 0, length: 2 });
		expect(first.total).toBe(2);
		expect(EMPTY_STATS.total).toBe(0);
	});

	it("formats percentages and the copied history", () => {
		expect(percent(0, 0)).toBe("0%");
		expect(percent(1, 3)).toBe("33.3%");
		const flips: Side[] = [0, 0, 1];
		expect(historyText(addFlips(EMPTY_STATS, flips), flips, { a: "Tea", b: "Coffee" })).toBe(
			"3 flips: 2 Tea (66.7%), 1 Coffee (33.3%)\nLongest streak: 2 Tea\nTea, Tea, Coffee",
		);
	});
});

describe("best of N", () => {
	it("ends as soon as one side has the majority", () => {
		expect(seriesStatus([0, 1], 3)).toEqual({ score: [1, 1], target: 2, winner: null });
		expect(seriesStatus([0, 1, 1], 3).winner).toBe(1);
		expect(seriesStatus([0, 0, 0], 5)).toEqual({ score: [3, 0], target: 3, winner: 0 });
		expect(seriesStatus([0, 0, 0, 1, 1, 1], 7).winner).toBeNull();
		expect(seriesStatus([0, 0, 0, 1, 1, 1, 1], 7).winner).toBe(1);
	});
});

describe("input", () => {
	it("accepts 1 to 1,000 whole coins only", () => {
		expect(parseCoinCount("1000")).toEqual({ count: 1000 });
		for (const bad of ["", "0", "1001", "2.5", "-3", "abc", "1e2"]) expect(parseCoinCount(bad)).toHaveProperty("error");
	});

	it("falls back to Heads and Tails and refuses equal names", () => {
		expect(resolveLabels("  ", "").labels).toEqual({ a: "Heads", b: "Tails" });
		expect(resolveLabels(" Tea ", "Coffee")).toEqual({ labels: { a: "Tea", b: "Coffee" }, error: null });
		expect(resolveLabels("yes", "YES").error).not.toBeNull();
		expect(resolveLabels("tails", "").error).not.toBeNull();
		expect(resolveLabels("x".repeat(50), "").labels.a).toHaveLength(20);
	});
});

describe("probabilities quoted on the page", () => {
	it("gives 1 in 32 for five heads in five flips", () => {
		expect(chanceAllSame(5)).toBe(0.03125);
		expect(bruteForce(5, (f) => f.every((x) => x === 0))).toBe(0.03125);
	});

	it("matches brute force for runs in short sequences", () => {
		for (const [n, k] of [[5, 5], [10, 3], [12, 5], [14, 4]] as const) {
			expect(chanceOfRun(n, k)).toBeCloseTo(bruteForce(n, (f) => longestOf(f, 0) >= k), 12);
			expect(chanceOfRunEitherSide(n, k)).toBeCloseTo(bruteForce(n, (f) => longestOf(f) >= k), 12);
		}
		expect(chanceOfRun(4, 5)).toBe(0);
		expect(chanceOfRunEitherSide(1, 1)).toBe(1);
	});

	it("matches an independent recurrence for 100 flips", () => {
		// P(first run of 5 heads ends at flip n) = 2^-6 * P(no run in the first n-6).
		const no = [1, 1, 1, 1, 1, 1 - 1 / 32];
		for (let n = 6; n <= 100; n++) no[n] = no[n - 1] - no[n - 6] / 64;
		expect(chanceOfRun(100, 5)).toBeCloseTo(1 - no[100], 12);
		expect((chanceOfRun(100, 5) * 100).toFixed(1)).toBe("81.0");
		expect((chanceOfRunEitherSide(100, 5) * 100).toFixed(1)).toBe("97.2");
	});

	it("gives the binomial values for 10 and 100 flips", () => {
		expect(chanceExactly(10, 5)).toBeCloseTo(252 / 1024, 15);
		expect((chanceExactly(100, 50) * 100).toFixed(1)).toBe("8.0");
	});

	it("backs the best-of-N, streak and range figures in the page text", () => {
		expect((chanceExactly(10, 5) * 100).toFixed(1)).toBe("24.6");
		expect(typicalRange(1000)).toEqual({ low: 469, high: 531 });
		expect((chanceOfRunEitherSide(1000, 10) * 100).toFixed(0)).toBe("62");
		// A best of 3 ends after two flips when they match.
		expect(bruteForce(3, (f) => seriesStatus(f.slice(0, 2), 3).winner !== null)).toBe(0.5);
		// A best of 7 needs flip seven when the first six split 3-3.
		expect(bruteForce(6, (f) => seriesStatus(f, 7).winner === null)).toBe(0.3125);
		for (const n of [3, 5, 7] as const) expect(bruteForce(n, (f) => seriesStatus(f, n).winner === 0)).toBe(0.5);
	});

	it("finds the smallest central range that covers 95%", () => {
		for (const n of [1, 2, 7, 10, 100, 1000]) {
			const { low, high } = typicalRange(n);
			let inside = 0;
			for (let k = low; k <= high; k++) inside += chanceExactly(n, k);
			expect(low + high).toBe(n);
			expect(inside).toBeGreaterThanOrEqual(0.95 - 1e-9);
			if (high - low >= 2) {
				expect(inside - chanceExactly(n, low) - chanceExactly(n, high)).toBeLessThan(0.95);
			}
		}
		expect(typicalRange(100)).toEqual({ low: 40, high: 60 });
		// Normal approximation for a large total: 1.96 * sqrt(n) / 2 = 310.
		expect(Math.abs(typicalRange(100_000).high - 50_310)).toBeLessThanOrEqual(1);
	});
});
