import { describe, expect, it } from "bun:test";
import {
	LEVEL_DEFAULT_DB,
	LEVEL_MAX_DB,
	LEVEL_MIN_DB,
	type Heard,
	clampLevelDb,
	dbToGain,
	diagnoseChannels,
	formatHz,
	highestTone,
	panGains,
	panSweepAt,
	parseFrequency,
	sweepFrequencyAt,
} from "@/lib/device/speaker-tones";
import { FADE_SECONDS, RampedGain, beepCycle, pinkNoiseLoop } from "@/lib/device/speaker-graph";

describe("speaker levels", () => {
	it("converts dB to gain (20 dB is a factor of ten)", () => {
		expect(dbToGain(0)).toBe(1);
		expect(dbToGain(-20)).toBeCloseTo(0.1, 10);
		expect(dbToGain(-6.0206)).toBeCloseTo(0.5, 5);
	});

	it("never lets the slider reach full scale", () => {
		expect(clampLevelDb(0)).toBe(LEVEL_MAX_DB);
		expect(clampLevelDb(-500)).toBe(LEVEL_MIN_DB);
		expect(clampLevelDb(Number.NaN)).toBe(LEVEL_DEFAULT_DB);
		expect(dbToGain(LEVEL_MAX_DB)).toBeLessThan(0.32);
	});
});

describe("frequency sweep", () => {
	it("spends equal time on every octave", () => {
		expect(sweepFrequencyAt(0, 20, 20000, 20)).toBe(20);
		expect(sweepFrequencyAt(20, 20, 20000, 20)).toBeCloseTo(20000, 6);
		// 20 Hz to 20 kHz is three decades, so the thirds land on 200 Hz and 2 kHz.
		expect(sweepFrequencyAt(20 / 3, 20, 20000, 20)).toBeCloseTo(200, 6);
		expect(sweepFrequencyAt(40 / 3, 20, 20000, 20)).toBeCloseTo(2000, 6);
		// Half way is the geometric mean, sqrt(20 * 20000).
		expect(sweepFrequencyAt(10, 20, 20000, 20)).toBeCloseTo(632.4555, 3);
		expect(sweepFrequencyAt(99, 20, 20000, 20)).toBeCloseTo(20000, 6);
	});

	it("stays below half the sample rate", () => {
		expect(highestTone(48000)).toBe(20000);
		expect(highestTone(44100)).toBe(20000);
		expect(highestTone(16000)).toBe(7300);
	});
});

describe("panning", () => {
	it("silences the far side completely at the ends", () => {
		expect(panGains(-1)).toEqual({ left: 1, right: 0 });
		expect(panGains(1)).toEqual({ left: 0, right: 1 });
	});

	it("keeps the total power constant across the sweep", () => {
		for (const pan of [-1, -0.7, -0.2, 0, 0.4, 0.9, 1]) {
			const { left, right } = panGains(pan);
			expect(left ** 2 + right ** 2).toBeCloseTo(1, 10);
		}
		expect(20 * Math.log10(panGains(0).left)).toBeCloseTo(-3.0103, 3);
	});

	it("goes left, right and left again", () => {
		expect(panSweepAt(0, 10)).toBe(-1);
		expect(panSweepAt(2.5, 10)).toBeCloseTo(0, 10);
		expect(panSweepAt(5, 10)).toBe(1);
		expect(panSweepAt(10, 10)).toBe(-1);
	});
});

describe("frequency input", () => {
	it("accepts the audible range and explains the rest", () => {
		expect(parseFrequency("440")).toEqual({ ok: true, hz: 440 });
		expect(parseFrequency(" 20 ")).toEqual({ ok: true, hz: 20 });
		expect(parseFrequency("20000")).toEqual({ ok: true, hz: 20000 });
		for (const bad of ["", "abc", "19", "20001", "-5", "Infinity"]) expect(parseFrequency(bad).ok).toBe(false);
		expect(parseFrequency("9000", 7200)).toEqual({ ok: false, error: "Choose a frequency from 20 to 7200 Hz." });
	});

	it("prints readable frequencies", () => {
		expect(formatHz(440)).toBe("440 Hz");
		expect(formatHz(1000)).toBe("1 kHz");
		expect(formatHz(2512)).toBe("2.51 kHz");
		expect(formatHz(14235)).toBe("14.2 kHz");
	});
});

describe("channel diagnosis", () => {
	const id = (l: Heard, r: Heard) => diagnoseChannels(l, r).id;

	it("names the fault from the two answers", () => {
		expect(id("left", "right")).toBe("ok");
		expect(id("right", "left")).toBe("swapped");
		expect(id("both", "both")).toBe("mono");
		expect(id("none", "right")).toBe("left-dead");
		expect(id("left", "none")).toBe("right-dead");
		expect(id("none", "none")).toBe("no-sound");
		expect(id("none", "left")).toBe("swapped-dead");
		expect(id("right", "none")).toBe("swapped-dead");
		expect(id("left", "left")).toBe("one-sided");
		expect(id("both", "right")).toBe("leak");
	});

	it("only calls one of the sixteen combinations correct", () => {
		const all: Heard[] = ["left", "right", "both", "none"];
		const good = all.flatMap((l) => all.map((r) => diagnoseChannels(l, r))).filter((d) => d.ok);
		expect(good).toHaveLength(1);
	});
});

describe("test signals", () => {
	it("puts the right number of separate chimes in a cycle, with soft edges", () => {
		for (const count of [1, 2, 3]) {
			const cycle = beepCycle(48000, count);
			// Count stretches of sound separated by more than 50 ms of silence.
			let bursts = 0;
			let quiet = 48000;
			for (const value of cycle) {
				if (Math.abs(value) > 0.001) {
					if (quiet > 2400) bursts++;
					quiet = 0;
				} else quiet++;
			}
			expect(bursts).toBe(count);
			expect(Math.abs(cycle[0])).toBeLessThan(1e-6);
			expect(cycle[cycle.length - 1]).toBe(0);
			expect(cycle.reduce((m, v) => Math.max(m, Math.abs(v)), 0)).toBeLessThanOrEqual(1);
		}
	});

	it("makes noise that is pink (about -3 dB per octave) and loops without a jump", () => {
		const rate = 48000;
		const noise = pinkNoiseLoop(rate, 4);
		expect(noise.reduce((m, v) => Math.max(m, Math.abs(v)), 0)).toBeCloseTo(1, 5);
		// Average power density around a frequency, by correlating many short blocks (Goertzel).
		const density = (hz: number) => {
			const size = 4800;
			let total = 0;
			for (let start = 0; start + size <= noise.length; start += size) {
				let re = 0;
				let im = 0;
				for (let i = 0; i < size; i++) {
					const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / size);
					re += w * noise[start + i] * Math.cos((2 * Math.PI * hz * i) / rate);
					im += w * noise[start + i] * Math.sin((2 * Math.PI * hz * i) / rate);
				}
				total += re * re + im * im;
			}
			return total;
		};
		const band = (hz: number) => [0.9, 0.93, 0.96, 1, 1.04, 1.07, 1.1].reduce((s, k) => s + density(hz * k), 0);
		// 250 Hz to 4 kHz is four octaves, so the density should drop by 12 dB.
		const drop = 10 * Math.log10(band(250) / band(4000));
		expect(drop).toBeGreaterThan(9.5);
		expect(drop).toBeLessThan(14.5);
		let largestStep = 0;
		for (let i = 1; i < noise.length; i++) largestStep = Math.max(largestStep, Math.abs(noise[i] - noise[i - 1]));
		expect(Math.abs(noise[0] - noise[noise.length - 1])).toBeLessThan(largestStep);
	});
});

describe("ramped gain", () => {
	it("starts a new ramp from the value it has reached, so there is no jump", () => {
		const calls: [string, number, number?][] = [];
		const param = {
			setValueAtTime: (v: number, t: number) => calls.push(["set", v, t]),
			linearRampToValueAtTime: (v: number, t: number) => calls.push(["ramp", v, t]),
			cancelScheduledValues: (t: number) => calls.push(["cancel", t]),
		} as unknown as AudioParam;
		const gain = new RampedGain(param, 0, 0);
		gain.rampTo(1, 0);
		expect(gain.valueAt(FADE_SECONDS / 2)).toBeCloseTo(0.5, 10);
		gain.rampTo(0, FADE_SECONDS / 2);
		expect(calls.slice(-3)).toEqual([
			["cancel", FADE_SECONDS / 2],
			["ramp", 0.5, FADE_SECONDS / 2],
			["ramp", 0, FADE_SECONDS * 1.5],
		]);
		expect(gain.valueAt(1)).toBe(0);
	});
});
