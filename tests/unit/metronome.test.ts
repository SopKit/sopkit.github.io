import { describe, expect, it } from "bun:test";
import { ClickClock, type Rhythm, clampBpm, clickKind, clickSeconds, renderClicks, tapTempo } from "../../src/lib/audio/metronome";

const rhythm = (extra: Partial<Rhythm> = {}): Rhythm => ({ bpm: 120, beats: 4, division: 1, accent: true, ...extra });

describe("metronome timing", () => {
	it("has the right gap between clicks", () => {
		expect(clickSeconds(rhythm())).toBe(0.5);
		expect(clickSeconds(rhythm({ bpm: 90, division: 3 }))).toBeCloseTo(60 / 270, 12);
		expect(clampBpm(12)).toBe(30);
		expect(clampBpm(999)).toBe(300);
	});

	it("does not drift over ten minutes, however the clicks are collected", () => {
		// 137 BPM does not divide a second evenly. 1370 beats must take 600 s.
		const clock = new ClickClock(0, rhythm({ bpm: 137 }));
		const times: number[] = [];
		for (let now = 0; now < 600.3; now += 0.025) times.push(...clock.take(now + 0.1).map((click) => click.time));
		expect(times[1370]).toBeCloseTo(600, 9);
		expect(times[685]).toBeCloseTo(300, 9);
	});

	it("accents the first beat of each bar", () => {
		const kinds = new ClickClock(0, rhythm({ beats: 3, division: 2 })).take(3).map((click) => click.kind);
		expect(kinds.slice(0, 7)).toEqual(["accent", "sub", "beat", "sub", "beat", "sub", "accent"]);
		expect(clickKind(0, rhythm({ accent: false }))).toBe("beat");
	});

	it("changes tempo at the next click without a gap", () => {
		const clock = new ClickClock(10, rhythm());
		expect(clock.take(11.1).map((click) => click.time)).toEqual([10, 10.5, 11]);
		clock.change(rhythm({ bpm: 60 }));
		expect(clock.take(13.6).map((click) => [click.time, click.beat])).toEqual([
			[11.5, 3],
			[12.5, 0],
			[13.5, 1],
		]);
	});
});

describe("tap tempo", () => {
	it("averages steady taps and starts again after a pause", () => {
		let taps: number[] = [];
		let bpm: number | null = null;
		for (const at of [0, 510, 990, 1500]) ({ taps, bpm } = tapTempo(taps, at));
		expect(bpm).toBe(120);
		({ taps, bpm } = tapTempo(taps, 9000));
		expect(bpm).toBeNull();
		expect(taps).toEqual([9000]);
	});
});

describe("saved click track", () => {
	it("puts each click on its sample", () => {
		const rate = 48000;
		const track = renderClicks(rhythm({ bpm: 100 }), 6, rate, 1);
		expect(track.length).toBe(6 * rate);
		// Beat 5 starts at 5 x 0.6 s = 3 s: silence just before, sound just after.
		const loudest = (from: number, to: number) => track.slice(from, to).reduce((max, value) => Math.max(max, Math.abs(value)), 0);
		expect(loudest(3 * rate - 2000, 3 * rate)).toBe(0);
		expect(loudest(3 * rate, 3 * rate + 200)).toBeGreaterThan(0.4);
	});
});
