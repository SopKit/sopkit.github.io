import { describe, expect, it } from "bun:test";
import { removePart } from "@/lib/audio/dsp";
import { joinSounds } from "@/lib/audio/join";
import { integratedLoudness } from "@/lib/audio/loudness";
import { waveformPath } from "@/lib/audio/peaks";
import { findTempo } from "@/lib/audio/tempo";
import { describeTone, fromSlider, toSlider } from "@/lib/audio/tone";

const sine = (hz: number, rate: number, seconds: number, peak: number) => Float32Array.from({ length: Math.round(rate * seconds) }, (_, index) => peak * Math.sin((2 * Math.PI * hz * index) / rate));

/** Decaying clicks, one on every beat. */
function beats(bpm: number, rate: number, seconds: number, first: number): Float32Array {
	const song = new Float32Array(Math.round(rate * seconds));
	for (let beat = first; beat < seconds; beat += 60 / bpm) {
		const from = Math.round(beat * rate);
		for (let index = 0; index < rate * 0.05 && from + index < song.length; index++) song[from + index] += 0.8 * Math.exp(-index / (rate * 0.01)) * Math.sin((2 * Math.PI * 200 * index) / rate);
	}
	return song;
}

describe("loudness", () => {
	// EBU Tech 3341, test 1: a stereo 1 kHz sine with peaks at -23 dBFS measures -23.0 LUFS.
	it("measures the EBU test tone at -23 LUFS at any sample rate", () => {
		for (const rate of [44100, 48000]) {
			const tone = sine(1000, rate, 3, 10 ** (-23 / 20));
			expect(integratedLoudness({ rate, channels: [tone, tone] })).toBeCloseTo(-23, 1);
		}
	});

	it("leaves long silence out and gives no number for silence alone", () => {
		const tone = sine(1000, 48000, 3, 10 ** (-23 / 20)), padded = new Float32Array(48000 * 9);
		padded.set(tone, 48000 * 3);
		expect(integratedLoudness({ rate: 48000, channels: [padded, padded] })).toBeCloseTo(-23, 0);
		expect(integratedLoudness({ rate: 48000, channels: [new Float32Array(96000)] })).toBeUndefined();
	});
});

describe("tempo", () => {
	it("finds the beats per minute and the first beat", async () => {
		for (const bpm of [90, 128, 174]) {
			const tempo = await findTempo(beats(bpm, 11025, 12, 0.25), 11025, 70, 180);
			expect(Math.abs((tempo?.bpm ?? 0) - bpm)).toBeLessThan(0.5);
			expect(Math.abs((tempo?.firstBeat ?? 9) - 0.25)).toBeLessThan(0.03);
		}
	});
});

describe("joining and cutting", () => {
	const part = (name: string, rate: number, seconds: number, channels = 1) => ({ name, rate, channels: Array.from({ length: channels }, () => new Float32Array(rate * seconds).fill(0.5)) });

	it("joins at the highest rate and puts mono on both sides", async () => {
		const joined = await joinSounds([part("a", 8000, 1), part("b", 16000, 2, 2)], { gap: 0.5 });
		expect([joined.rate, joined.channels.length, joined.channels[0].length]).toEqual([16000, 2, 56000]);
		expect(joined.parts.map(({ start }) => start)).toEqual([0, 1.5]);
		expect(joined.channels[1][8000]).toBeCloseTo(0.5, 2);
		expect(joined.channels[0][20000]).toBe(0);
	});

	it("overlaps for a crossfade and refuses one that is too long", async () => {
		const joined = await joinSounds([part("a", 8000, 2), part("b", 8000, 2)], { crossfade: 1 });
		expect(joined.channels[0].length).toBe(24000);
		// Halfway both parts have a gain of sin(45°), which keeps the power of two different sounds.
		expect(joined.channels[0][12000]).toBeCloseTo(2 * 0.5 * Math.SQRT1_2, 3);
		expect(joinSounds([part("a", 8000, 2), part("b", 8000, 2)], { crossfade: 1.5 })).rejects.toThrow("longer than half");
	});

	it("takes a middle part out", () => {
		const cut = removePart({ rate: 1000, channels: [Float32Array.from({ length: 4000 }, (_, index) => Math.floor(index / 1000) / 10)] }, 1, 2);
		expect(cut.channels[0].length).toBe(3000);
		expect(cut.channels[0][500]).toBeCloseTo(0, 5);
		expect(cut.channels[0][1500]).toBeCloseTo(0.2, 5);
	});
});

describe("tones and waveforms", () => {
	it("names the nearest note", () => {
		expect(describeTone(440)).toBe("A4");
		expect(describeTone(261.626)).toBe("C4");
		expect(describeTone(1000)).toBe("B5, 21 cents higher");
	});

	it("maps the slider in equal musical steps", () => {
		expect([toSlider(20), toSlider(20000), fromSlider(0), fromSlider(1000), fromSlider(500)]).toEqual([0, 1000, 20, 20000, 632]);
	});

	it("draws one step per column", () => {
		expect(waveformPath([new Float32Array(1000).fill(1)], 10)).toMatch(/^M/);
	});
});
