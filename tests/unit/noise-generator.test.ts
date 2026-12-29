import { describe, expect, it } from "bun:test";
import { NOISE_RMS, type NoiseColor, noiseLoop, repeatLoop, sliderGain } from "../../src/lib/audio/noise";

const RATE = 44100;

function seeded(seed = 7) {
	let state = seed;
	return () => {
		state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
		return state / 4294967296;
	};
}

/** Mean power per Hz near a frequency, from many short Hann-windowed transforms. */
function density(samples: Float32Array, hz: number): number {
	const size = 8192;
	const bins = [-3, -2, -1, 0, 1, 2, 3].map((step) => hz * 2 ** (step / 18));
	let sum = 0;
	let frames = 0;
	for (let at = 0; at + size <= samples.length; at += size) {
		for (const bin of bins) {
			let re = 0;
			let im = 0;
			const turn = (2 * Math.PI * bin) / RATE;
			for (let i = 0; i < size; i++) {
				const value = samples[at + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / size));
				re += value * Math.cos(turn * i);
				im += value * Math.sin(turn * i);
			}
			sum += re * re + im * im;
		}
		frames++;
	}
	return sum / frames / bins.length;
}

const slope = (color: NoiseColor) => {
	const loop = noiseLoop(color, RATE, 6, seeded());
	return (10 * Math.log10(density(loop, 8000) / density(loop, 125))) / 6; // six octaves
};

describe("noise colours", () => {
	it("falls by 0, 3 and 6 dB per octave", () => {
		expect(slope("white")).toBeCloseTo(0, 0);
		expect(Math.abs(slope("pink") + 3.01)).toBeLessThan(0.35);
		expect(Math.abs(slope("brown") + 6.02)).toBeLessThan(0.45);
	}, 30000);

	it("has the same level for each colour and does not clip", () => {
		for (const color of ["white", "pink", "brown"] as const) {
			const loop = noiseLoop(color, RATE, 6, seeded(3));
			const rms = Math.sqrt(loop.reduce((sum, value) => sum + value * value, 0) / loop.length);
			expect(rms).toBeCloseTo(NOISE_RMS, 3);
			expect(loop.reduce((max, value) => Math.max(max, Math.abs(value)), 0)).toBeLessThan(1);
		}
	});

	it("joins its end to its start without a jump", () => {
		// Brown noise moves slowly, so a bad joint would stand out from the usual step.
		const loop = noiseLoop("brown", RATE, 4, seeded(11));
		let usual = 0;
		for (let i = 1; i < loop.length; i++) usual = Math.max(usual, Math.abs(loop[i] - loop[i - 1]));
		expect(Math.abs(loop[0] - loop[loop.length - 1])).toBeLessThan(usual * 1.01);
	});

	it("maps the slider and fills a file", () => {
		expect(sliderGain(0)).toBe(0);
		expect(sliderGain(50)).toBe(0.25);
		expect(sliderGain(140)).toBe(1);
		const file = repeatLoop(new Float32Array([0.5, -0.5]), 9, 1, 2);
		expect([...file]).toEqual([0, -0.25, 0.5, -0.5, 0.5, -0.5, 0.5, -0.25, 0]);
	});
});
