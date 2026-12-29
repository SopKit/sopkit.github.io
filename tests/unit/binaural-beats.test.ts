import { describe, expect, it } from "bun:test";
import { BINAURAL_LEVEL, earFrequencies, renderBinaural } from "../../src/lib/audio/binaural";

/** Counts rising zero crossings, which is the number of waves. */
const waves = (samples: Float32Array) => samples.reduce((sum, value, i) => sum + (i > 0 && samples[i - 1] < 0 && value >= 0 ? 1 : 0), 0);

describe("binaural beats", () => {
	it("adds the beat to the right ear only", () => {
		expect(earFrequencies(200, 10)).toEqual({ left: 200, right: 210 });
		expect(earFrequencies(200, 0.1 + 0.2)).toEqual({ left: 200, right: 200.3 });
	});

	it("puts the exact number of waves in each channel", () => {
		const [left, right] = renderBinaural(200, 10, 10, 44100, 1);
		expect(left.length).toBe(441000);
		// 200 Hz for 10 s is 2000 waves; the first one starts at sample 0 without a crossing.
		expect(waves(left)).toBeGreaterThanOrEqual(1999);
		expect(waves(left)).toBeLessThanOrEqual(2000);
		expect(waves(right) - waves(left)).toBe(100);
		expect(left.reduce((max, value) => Math.max(max, Math.abs(value)), 0)).toBeCloseTo(BINAURAL_LEVEL, 2);
	});

	it("ends where it began, so the file can loop", () => {
		const [, right] = renderBinaural(218.3, 7.4, 10, 44100, 1);
		const step = 2 * Math.PI * (225.7 / 44100) * BINAURAL_LEVEL;
		expect(Math.abs(right[0] - right[right.length - 1])).toBeLessThan(step * 1.01);
	});
});
