import { describe, expect, it } from "bun:test";
import {
	QUIET_MS,
	bestKey,
	cleanBests,
	liveCps,
	newRun,
	peakPerSecond,
	pressesInLastSecond,
	registerPress,
	scorePresses,
	tickRun,
	withBest,
	type CpsRun,
} from "@/lib/device/cps-score";

const every = (gap: number, count: number, from = 0) => Array.from({ length: count }, (_, i) => from + i * gap);

const play = (durationSec: number, times: number[]): CpsRun =>
	times.reduce((run, t) => registerPress(tickRun(run, t), t), newRun(durationSec));

describe("CPS run control", () => {
	it("starts the clock on the first press and counts that press", () => {
		const run = registerPress(newRun(5), 12_345.6);
		expect(run.phase).toBe("running");
		expect(run.startedAt).toBe(12_345.6);
		expect(run.presses).toEqual([12_345.6]);
	});

	it("does not count a press at or after the end", () => {
		const run = play(1, [1000, 1500, 1999.9, 2000, 2010]);
		expect(run.presses).toEqual([1000, 1500, 1999.9]);
		expect(run.late).toBe(2);
		expect(run.phase).toBe("cooldown");
	});

	it("uses the time of the press, not the time it was delivered", () => {
		// The clock is already past the end when a press made at 999 ms arrives.
		const waiting = tickRun(registerPress(newRun(1), 0), 1020);
		expect(registerPress(waiting, 999).presses).toEqual([0, 999]);
		const closed = tickRun(registerPress(newRun(1), 0), 1200);
		expect(closed.phase).toBe("cooldown");
		expect(registerPress(closed, 999).presses).toEqual([0, 999]);
	});

	it("does not start a new run while the visitor keeps clicking", () => {
		const run = play(1, every(100, 60));
		expect(run.phase).toBe("cooldown");
		expect(run.startedAt).toBe(0);
		expect(run.presses).toHaveLength(10);
		expect(run.late).toBe(50);
		const lastPress = 5900;
		expect(tickRun(run, lastPress + QUIET_MS - 1).phase).toBe("cooldown");
		const unlocked = tickRun(run, lastPress + QUIET_MS);
		expect(unlocked.phase).toBe("done");
		expect(registerPress(unlocked, 9000)).toMatchObject({ phase: "running", startedAt: 9000, presses: [9000], late: 0 });
	});
});

describe("CPS scoring", () => {
	it("divides counted presses by the test length", () => {
		// 31 presses 160 ms apart: the last is at 4,800 ms, inside 5 s.
		const s = scorePresses(every(160, 31, 700), 5);
		expect(s.clicks).toBe(31);
		expect(s.averageCps).toBe(6.2);
		// Seconds hold presses 0-6, 7-12, 13-18, 19-24 and 25-30.
		expect(s.perSecond).toEqual([7, 6, 6, 6, 6]);
	});

	it("finds a peak that straddles two whole seconds", () => {
		const times = [0, 600, 700, 800, 900, 1000, 1100, 1200, 1500, 2600];
		// 600 to 1500 ms holds 8 presses, more than either whole second (5 and 4).
		expect(scorePresses(times, 3).perSecond).toEqual([5, 4, 1]);
		expect(peakPerSecond(times)).toBe(8);
	});

	it("treats exactly 1,000 ms apart as separate one-second windows", () => {
		expect(peakPerSecond([0, 1000, 2000])).toBe(1);
		expect(peakPerSecond([])).toBe(0);
	});

	it("reports the standard deviation of the gaps", () => {
		// Gaps 2, 4, 4, 4, 5, 5, 7, 9: the textbook set with mean 5 and SD 2.
		const s = scorePresses([0, 2, 6, 10, 14, 19, 24, 31, 40], 1);
		expect(s.gaps?.meanMs).toBe(5);
		expect(s.gaps?.spreadMs).toBe(2);
		expect(s.gaps?.spreadPercent).toBe(40);
		expect(s.gaps?.shortestMs).toBe(2);
		expect(s.gaps?.longestMs).toBe(9);
	});

	it("has no spread for perfectly even clicks and none at all for two clicks", () => {
		expect(scorePresses(every(100, 10), 1).gaps?.spreadMs).toBe(0);
		expect(scorePresses([0, 100], 1).gaps).toBeNull();
	});

	it("keeps per-second counts equal to the total on the longest run", () => {
		const s = scorePresses(every(70, 1500), 100);
		expect(s.perSecond).toHaveLength(100);
		expect(s.perSecond.reduce((a, b) => a + b, 0)).toBe(s.clicks);
		expect(s.clicks).toBe(1429); // floor(99,999 / 70) + 1
	});
});

describe("live readings", () => {
	it("divides by one second at first, then by elapsed time", () => {
		expect(liveCps([0], 0, 1)).toBe(1);
		expect(liveCps(every(100, 20), 0, 2000)).toBe(10);
	});
	it("counts the last second only", () => {
		expect(pressesInLastSecond([0, 500, 1000, 1400], 1500)).toBe(2);
	});
});

describe("best scores", () => {
	it("keeps modes and durations apart and only ever goes up", () => {
		const key = bestKey("space", 10);
		let bests = withBest({}, key, 60);
		bests = withBest(bests, key, 55);
		bests = withBest(bests, bestKey("click", 10), 40);
		expect(bests).toEqual({ "space-10": 60, "click-10": 40 });
	});
	it("ignores corrupt stored data", () => {
		expect(cleanBests(null)).toEqual({});
		expect(cleanBests("x")).toEqual({});
		expect(cleanBests({ "click-5": "99", "click-7": 3, "space-1": -2, "space-5": 31 })).toEqual({ "space-5": 31 });
	});
	it("does not store a score of zero", () => {
		expect(withBest({}, "click-1", 0)).toEqual({});
	});
});
