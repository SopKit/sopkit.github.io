import { describe, expect, it } from "bun:test";
import { judgePress, mergeBest, parseBest, pressTime, randomWait, soundOnset, summarize } from "@/lib/device/reaction-stats";

describe("reaction time statistics", () => {
	it("matches a hand-worked set of five rounds", () => {
		// Sorted: 212 228 231 247 302. Sum 1220, mean 244, middle value 231, 302 - 212 = 90.
		expect(summarize([247, 302, 231, 212, 228])).toEqual({ median: 231, mean: 244, best: 212, slowest: 302, spread: 90 });
	});
	it("averages the middle pair of an even count and handles no rounds", () => {
		expect(summarize([200, 300, 220, 240])?.median).toBe(230);
		expect(summarize([])).toBeNull();
	});
});

describe("random wait", () => {
	it("covers 2 to 5 seconds", () => {
		expect(randomWait(() => 0)).toBe(2000);
		expect(randomWait(() => 0.5)).toBe(3500);
		expect(randomWait(() => 0.999999)).toBeLessThan(5000);
	});
});

describe("judging a press", () => {
	it("rejects a press before the change was on screen", () => {
		expect(judgePress(1000, null)).toEqual({ kind: "early" });
		expect(judgePress(999.9, 1000)).toEqual({ kind: "early" });
	});
	it("treats anything under 100 ms as a guess", () => {
		expect(judgePress(1099, 1000)).toEqual({ kind: "guess", ms: 99 });
		expect(judgePress(1100, 1000)).toEqual({ kind: "valid", ms: 100 });
		expect(judgePress(1231, 1000)).toEqual({ kind: "valid", ms: 231 });
	});
	it("uses the event's own time, unless it is on another clock", () => {
		expect(pressTime(4990, 5000)).toBe(4990);
		expect(pressTime(1767000000000, 5000)).toBe(5000);
		expect(pressTime(0, 5000)).toBe(5000);
	});
});

describe("sound start time", () => {
	const fallback = { currentTime: 10, now: 50000, latencySeconds: 0.02 };
	it("maps the audio clock to the page clock", () => {
		// Audio second 9.98 is leaving the speaker at 50000 ms, so second 12 leaves it 2020 ms later.
		expect(soundOnset(12, { contextTime: 9.98, performanceTime: 50000 }, fallback)).toBeCloseTo(52020, 6);
	});
	it("falls back to the reported latency", () => {
		expect(soundOnset(12, null, fallback)).toBeCloseTo(52020, 6);
		expect(soundOnset(12, { contextTime: 0, performanceTime: 0 }, fallback)).toBeCloseTo(52020, 6);
		expect(soundOnset(12, { contextTime: 2, performanceTime: 50000 }, fallback)).toBeCloseTo(52020, 6);
	});
});

describe("saved best scores", () => {
	const run = { median: 231, mean: 244, best: 212, slowest: 302, spread: 90 };
	it("keeps the lower of old and new for each figure", () => {
		expect(mergeBest(undefined, run)).toEqual({ median: 231, single: 212 });
		expect(mergeBest({ median: 220, single: 215 }, run)).toEqual({ median: 220, single: 212 });
	});
	it("ignores damaged or impossible data", () => {
		expect(parseBest(null)).toEqual({});
		expect(parseBest("{oops")).toEqual({});
		expect(parseBest("null")).toEqual({});
		expect(parseBest('{"visual":{"median":5,"single":1},"sound":{"median":200,"single":180}}')).toEqual({ sound: { median: 200, single: 180 } });
	});
});
