import { describe, expect, setDefaultTimeout, test } from "bun:test";
import {
	applyFades,
	changeChannels,
	changePitch,
	changeRate,
	changeTempo,
	correlation,
	cutPauses,
	findPauses,
	noiseGate,
	numberInRange,
	peakLevel,
	quietLevel,
	resampleTo,
	toMono,
	toStereo,
	trimSound,
	type Sound,
} from "@/lib/audio/dsp";

// Half speed takes about five seconds, which is the default limit.
setDefaultTimeout(60_000);

const RATE = 44100;
const tone = (frequency: number, seconds: number, level = 0.5, rate = RATE) =>
	Float32Array.from({ length: Math.round(seconds * rate) }, (_, index) => level * Math.sin((2 * Math.PI * frequency * index) / rate));

/** Level of one frequency (Goertzel sum over the middle half), so tests can ask how much of a tone is present. */
function levelAt(channel: Float32Array, rate: number, frequency: number): number {
	const from = channel.length >> 2, to = from * 3;
	let re = 0, im = 0, weight = 0;
	for (let index = from; index < to; index++) {
		const window = Math.sin((Math.PI * (index - from)) / (to - from)) ** 2;
		re += channel[index] * window * Math.cos((2 * Math.PI * frequency * index) / rate);
		im += channel[index] * window * Math.sin((2 * Math.PI * frequency * index) / rate);
		weight += window;
	}
	return (2 * Math.hypot(re, im)) / weight;
}

/** Strongest frequency near a guess, to a tenth of a hertz. */
function pitchNear(channel: Float32Array, rate: number, guess: number): number {
	let best = 0, found = 0;
	for (let frequency = guess * 0.97; frequency <= guess * 1.03; frequency += 0.1) {
		const level = levelAt(channel, rate, frequency);
		if (level > best) { best = level; found = frequency; }
	}
	return found;
}

const cents = (actual: number, wanted: number) => Math.abs(1200 * Math.log2(actual / wanted));

describe("tempo", () => {
	const source: Sound = { rate: RATE, channels: [tone(440, 4), tone(1000, 4)] };

	for (const kind of ["music", "speech"] as const) {
		for (const speed of [0.5, 0.9, 1.25, 2]) {
			test(`${kind} at ${speed}: length changes, pitch stays within 2 cents, both sides keep their level`, async () => {
				const { rate, channels } = await changeTempo(source, speed, kind);
				expect(rate).toBe(RATE);
				expect(channels[0].length).toBe(Math.round((4 * RATE) / speed));
				expect(cents(pitchNear(channels[0], RATE, 440), 440)).toBeLessThan(2);
				expect(cents(pitchNear(channels[1], RATE, 1000), 1000)).toBeLessThan(2);
				const rms = (channel: Float32Array) => Math.sqrt(channel.reduce((sum, value) => sum + value * value, 0) / channel.length);
				expect(rms(channels[0])).toBeCloseTo(0.5 / Math.SQRT2, 1);
				expect(rms(channels[1])).toBeCloseTo(0.5 / Math.SQRT2, 1);
			});
		}
	}

	test("the result never passes full scale", async () => {
		const { channels } = await changeTempo({ rate: RATE, channels: [tone(440, 1, 1)] }, 0.7, "music");
		expect(peakLevel(channels)).toBeLessThanOrEqual(1);
	});

	test("a recording shorter than one block does not fail", async () => {
		const { channels } = await changeTempo({ rate: RATE, channels: [tone(440, 0.004)] }, 1.5, "speech");
		expect(channels[0].length).toBe(Math.round(Math.round(0.004 * RATE) / 1.5));
	});
});

describe("pitch", () => {
	// Equal temperament: A4 = 440 Hz, so C5 = 523.25 Hz and A3 = 220 Hz.
	for (const [semitones, wanted] of [[3, 523.2511], [12, 880], [-12, 220]] as const) {
		test(`${semitones} semitones moves 440 Hz to ${wanted} Hz and keeps every sample of length`, async () => {
			const source: Sound = { rate: RATE, channels: [tone(440, 3)] };
			const { channels } = await changePitch(source, semitones);
			expect(channels[0].length).toBe(source.channels[0].length);
			expect(cents(pitchNear(channels[0], RATE, wanted), wanted)).toBeLessThan(1);
		});
	}
});

describe("sample rate", () => {
	test("a 10 kHz tone does not come back as a false 2 kHz tone at 8000 Hz", async () => {
		const { rate, channels } = await changeRate({ rate: RATE, channels: [tone(10000, 1)] }, 8000);
		expect(rate).toBe(8000);
		expect(channels[0].length).toBe(8000);
		expect(20 * Math.log10(levelAt(channels[0], 8000, 2000) / 0.5)).toBeLessThan(-70);
	});

	test("a 1 kHz tone keeps its level and pitch from 44100 to 48000 Hz", async () => {
		const { channels } = await changeRate({ rate: RATE, channels: [tone(1000, 1)] }, 48000);
		expect(channels[0].length).toBe(48000);
		expect(levelAt(channels[0], 48000, 1000)).toBeCloseTo(0.5, 3);
	});

	test("pieces of a recording meet without a step", async () => {
		const source = tone(700, 1), step = 44100 / 48000;
		const whole = await resampleTo(source, 48000);
		const offset = 20000, margin = 1024;
		const first = Math.ceil(offset / step);
		const piece = await resampleTo(source.subarray(offset - margin, offset + 10000), 5000, undefined, { first: first * step - (offset - margin), step });
		for (let index = 0; index < 5000; index += 97) expect(piece[index]).toBeCloseTo(whole[first + index], 5);
	});
});

describe("silence", () => {
	// 1 s silence, 2 s tone, 3 s silence, 2 s tone, 0.1 s silence, 1 s tone, 1.5 s silence.
	const parts = [0, 2, 0, 2, 0, 1, 0], lengths = [1, 2, 3, 2, 0.1, 1, 1.5];
	const channel = new Float32Array(Math.round(10.6 * RATE));
	let at = 0;
	parts.forEach((loud, index) => {
		if (loud) channel.set(tone(440, lengths[index]).map((value) => value || 1e-2), at);
		at += Math.round(lengths[index] * RATE);
	});
	const sound: Sound = { rate: RATE, channels: [channel] };

	test("finds the three long pauses and leaves the 0.1 s gap", () => {
		const pauses = findPauses(sound, -45, 0.5).map(({ start, end }) => [start / RATE, end / RATE]);
		expect(pauses.length).toBe(3);
		expect(pauses[0][0]).toBe(0);
		expect(pauses[1][0]).toBeCloseTo(3, 2);
		expect(pauses[1][1]).toBeCloseTo(6, 2);
		expect(pauses[2][1]).toBeCloseTo(10.6, 3);
	});

	test("cutting to nothing leaves 5.1 s, keeping 0.2 s leaves 5.5 s", () => {
		const pauses = findPauses(sound, -45, 0.5);
		expect(cutPauses(sound, pauses, 0).channels[0].length / RATE).toBeCloseTo(5.1, 2);
		// 0.1 s at the start, 0.2 s in the middle, 0.1 s at the end.
		expect(cutPauses(sound, pauses, 0.2).channels[0].length / RATE).toBeCloseTo(5.5, 2);
	});

	test("a pause on one side only is not silence", () => {
		expect(findPauses({ rate: RATE, channels: [channel, tone(300, 10.6)] }, -45, 0.5).length).toBe(0);
	});

	test("the quiet level follows the noise floor", () => {
		const noisy = Float32Array.from(channel, (value, index) => value || (index % 2 ? 0.01 : -0.01));
		expect(quietLevel({ rate: RATE, channels: [noisy] })).toBeCloseTo(-40, 1);
		expect(quietLevel(sound)).toBe(-120);
	});
});

describe("noise gate", () => {
	test("loud sound passes, quiet sound drops by the reduction, length is kept", () => {
		const quiet = 10 ** (-50 / 20);
		const channel = new Float32Array(RATE * 2);
		channel.set(tone(440, 1), 0);
		channel.set(tone(440, 1, quiet), RATE);
		const { channels, closedShare } = noiseGate({ rate: RATE, channels: [channel] }, { threshold: -42, reduction: 20, attack: 4, release: 90 });
		expect(channels[0].length).toBe(channel.length);
		expect(peakLevel([channels[0].subarray(RATE / 2, RATE)])).toBeCloseTo(0.5, 3);
		expect(20 * Math.log10(peakLevel([channels[0].subarray(RATE * 1.9)]))).toBeCloseTo(-70, 0);
		// Closes when the 90 ms release has fallen from -6 to -42 dBFS, after about 0.37 s of the quiet second.
		expect(closedShare).toBeGreaterThan(0.28);
		expect(closedShare).toBeLessThan(0.35);
	});
});

describe("channels", () => {
	const left = Float32Array.of(1, 0, 0.5), right = Float32Array.of(0, 1, 0.5);
	const stereo: Sound = { rate: RATE, channels: [left, right] };

	test("stereo to mono is the average", () => expect([...toMono(stereo).channels[0]]).toEqual([0.5, 0.5, 0.5]));
	test("sides can be kept or swapped", () => {
		expect(changeChannels(stereo, "Left channel only").channels).toEqual([left]);
		expect(changeChannels(stereo, "Right channel only").channels).toEqual([right]);
		expect(changeChannels(stereo, "Swap left and right").channels).toEqual([right, left]);
		expect(changeChannels({ rate: RATE, channels: [left] }, "Mono to two channels").channels).toEqual([left, left]);
	});
	test("a mono file has no right side", () => expect(() => changeChannels({ rate: RATE, channels: [left] }, "Right channel only")).toThrow("one channel"));

	test("5.1: the centre reaches both sides at -3 dB, scaled so the sum cannot clip", () => {
		const one = Float32Array.of(1), none = Float32Array.of(0);
		const scale = 1 / (1 + Math.SQRT2);
		const centre = toStereo({ rate: 48000, channels: [none, none, one, none, none, none] }).channels;
		expect(centre[0][0]).toBeCloseTo(Math.SQRT1_2 * scale, 6);
		expect(centre[1][0]).toBeCloseTo(Math.SQRT1_2 * scale, 6);
		const full = toStereo({ rate: 48000, channels: [one, one, one, one, one, one] }).channels;
		expect(full[0][0]).toBeCloseTo(1, 6);
		expect(toStereo({ rate: 48000, channels: [none, none, none, one, none, none] }).channels[0][0]).toBe(0);
	});

	test("correlation is 1 for equal, -1 for opposite and undefined for a silent side", () => {
		const wave = tone(440, 0.1);
		expect(correlation(wave, wave)).toBeCloseTo(1, 6);
		expect(correlation(wave, wave.map((value) => -value))).toBeCloseTo(-1, 6);
		expect(correlation(wave, new Float32Array(wave.length))).toBeUndefined();
	});
});

describe("fades, trimming and input", () => {
	test("a one second fade is at half level after half a second", () => {
		const flat: Sound = { rate: 100, channels: [new Float32Array(500).fill(1)] };
		const [channel] = applyFades(flat, 1, 2).channels;
		expect(channel[0]).toBe(0);
		expect(channel[50]).toBeCloseTo(0.5, 6);
		expect(channel[200]).toBe(1);
		expect(channel[399]).toBeCloseTo(0.5, 6);
		expect(channel[499]).toBe(0);
	});

	test("trimming uses 0 as the end of the file and rejects an empty range", () => {
		const sound: Sound = { rate: 100, channels: [new Float32Array(1000)] };
		expect(trimSound(sound, 2, 5).channels[0].length).toBe(300);
		expect(trimSound(sound, 2, 0).channels[0].length).toBe(800);
		expect(() => trimSound(sound, 5, 2)).toThrow("later than Start");
		expect(() => trimSound(sound, 12, 0)).toThrow("10.00 seconds long");
	});

	test("empty and out-of-range numbers name the field", () => {
		expect(numberInRange("1.25", "Speed", 0.25, 4)).toBe(1.25);
		for (const value of ["", "0", "-1", "abc", "9"]) expect(() => numberInRange(value, "Speed", 0.25, 4)).toThrow("Speed: enter a number from 0.25 to 4.");
	});
});
