import { describe, expect, setDefaultTimeout, test } from "bun:test";
import { type Sound, applyFades, changeTempo } from "@/lib/audio/dsp";
import { editSound } from "@/lib/audio/edit";
import { type EditName, type Values, performEdit } from "@/lib/audio/edits";
import { createFft } from "@/lib/audio/fft";
import { type WavDepth, writeWav } from "@/lib/audio/wav";

setDefaultTimeout(60_000);

const RATE = 44100;
let seed = 3;
const noise = () => {
	seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
	return seed / 2 ** 31 - 1;
};
const tone = (frequency: number, seconds: number, level = 0.5) =>
	Float32Array.from({ length: Math.round(seconds * RATE) }, (_, index) => level * Math.sin((2 * Math.PI * frequency * index) / RATE));

describe("Fourier transform", () => {
	for (const size of [1, 2, 4, 8, 32, 64, 128, 512]) {
		test(`${size} points match the definition`, () => {
			const real = Float64Array.from({ length: size }, noise), imaginary = Float64Array.from({ length: size }, noise);
			const re = real.slice(), im = imaginary.slice();
			createFft(size)(re, im);
			for (let bin = 0; bin < size; bin++) {
				let a = 0, b = 0;
				for (let index = 0; index < size; index++) {
					const angle = (-2 * Math.PI * bin * index) / size;
					a += real[index] * Math.cos(angle) - imaginary[index] * Math.sin(angle);
					b += real[index] * Math.sin(angle) + imaginary[index] * Math.cos(angle);
				}
				expect(Math.abs(re[bin] - a)).toBeLessThan(1e-11);
				expect(Math.abs(im[bin] - b)).toBeLessThan(1e-11);
			}
		});
	}

	test("a size that is not a power of two is an error", () => expect(() => createFft(12)).toThrow("power of two"));
});

describe("WAV files", () => {
	/** The same file written one sample at a time, straight from the definition of the format. */
	function slowWav({ rate, channels }: Sound, depth: WavDepth): Buffer {
		const bytes = depth / 8, frames = channels[0].length, size = frames * channels.length * bytes;
		const file = Buffer.alloc(44 + size);
		file.write("RIFF", 0);
		file.writeUInt32LE(36 + size, 4);
		file.write("WAVEfmt ", 8);
		file.writeUInt32LE(16, 16);
		file.writeUInt16LE(depth === 32 ? 3 : 1, 20);
		file.writeUInt16LE(channels.length, 22);
		file.writeUInt32LE(rate, 24);
		file.writeUInt32LE(rate * channels.length * bytes, 28);
		file.writeUInt16LE(channels.length * bytes, 32);
		file.writeUInt16LE(depth, 34);
		file.write("data", 36);
		file.writeUInt32LE(size, 40);
		let at = 44;
		for (let frame = 0; frame < frames; frame++) {
			for (const channel of channels) {
				const sample = Math.max(-1, Math.min(1, channel[frame]));
				if (depth === 32) file.writeFloatLE(sample, at);
				else file.writeIntLE(Math.round(sample * (2 ** (depth - 1) - (sample < 0 ? 0 : 1))), at, bytes);
				at += bytes;
			}
		}
		return file;
	}

	for (const depth of [16, 24, 32] as const) {
		for (const count of [1, 2, 6]) {
			test(`${depth} bit, ${count} channels`, async () => {
				const channels = Array.from({ length: count }, () => Float32Array.from({ length: 777 }, () => noise() * 1.2));
				channels[0].set([0, 1, -1, 1e-9, -1e-9, 0.5, -0.5, 5, -5]);
				const file = Buffer.from(await writeWav({ rate: 48000, channels }, depth).arrayBuffer());
				expect(file.equals(slowWav({ rate: 48000, channels }, depth))).toBe(true);
			});
		}
	}
});

test("fades match the definition for every sample, also when they overlap", () => {
	const source = Float32Array.from({ length: 5000 }, noise);
	for (const [fadeIn, fadeOut] of [[0.02, 0.05], [0.1, 0.1], [0, 0.03], [0.03, 0], [1, 1], [0, 0]]) {
		const up = fadeIn * RATE, down = fadeOut * RATE;
		const wanted = source.map((sample, index) => sample * Math.min(up ? index / up : 1, down ? (source.length - index - 1) / down : 1, 1));
		expect(applyFades({ rate: RATE, channels: [source] }, fadeIn, fadeOut).channels[0]).toEqual(wanted);
	}
});

test("speech pieces join without a click: a steady tone stays steady", async () => {
	for (const speed of [0.6, 0.85, 1.2, 1.9]) {
		const [channel] = (await changeTempo({ rate: RATE, channels: [tone(220.5, 2)] }, speed, "speech")).channels;
		// The largest step between two samples of this tone is 0.5 × 2π × 220.5 / 44100.
		const steepest = 0.5 * 2 * Math.PI * (220.5 / RATE);
		let step = 0;
		for (let index = 1; index < channel.length; index++) step = Math.max(step, Math.abs(channel[index] - channel[index - 1]));
		expect(step).toBeLessThan(steepest * 1.1);
	}
});

describe("edits", () => {
	const stereo = (seconds = 1): Sound => ({ rate: RATE, channels: [tone(300, seconds), tone(500, seconds, 0.25)] });
	const cases: [EditName, Values, string[]][] = [
		["audio-tempo", { speed: "2", kind: "Music or mixed sound" }, ["Was 1.00 s. Speed 2, pitch unchanged."]],
		["audio-pitch", { semitones: "12", kind: "Speech only" }, ["+12 semitones: every frequency × 2.0000. Length unchanged."]],
		["audio-speed", { speed: "0.5" }, ["Was 1.00 s. The pitch moved by -12.00 semitones."]],
		["audio-fade", { fadeIn: "0.6", fadeOut: "0.6" }, ["Fade in 0.6 s, fade out 0.6 s.", "The two fades overlap in this 1.00 s sound, so it never reaches full volume."]],
		["stereo-to-mono", { mode: "Mix to mono" }, ["Source: stereo."]],
		["audio-volume", { gain: "3", limit: "Turn down until it is clean" }, ["Changed by +3.0 dB. The loudest point went from -6.02 dBFS to -3.02 dBFS."]],
		["reverse-audio", {}, []],
	];
	for (const [name, values, notes] of cases) {
		test(name, async () => {
			const outcome = await performEdit(name, stereo(), values, { format: "wav" });
			expect(outcome.notes).toEqual(notes);
			expect(outcome.blob?.size).toBe(44 + outcome.length * outcome.channels * 2);
		});
	}

	test("a wrong value names the field", () =>
		expect(performEdit("audio-tempo", stereo(), { speed: "9" }, { format: "wav" })).rejects.toThrow("Speed: enter a number from 0.25 to 4."));

	test("the worker gives the same file as the page, reports progress and passes errors on", async () => {
		const values = { speed: "0.8", kind: "Music or mixed sound" }, shares: number[] = [];
		const wanted = await performEdit("audio-tempo", stereo(15), values, { format: "wav" });
		const found = await editSound("audio-tempo", stereo(15), values, { format: "wav" }, undefined, (share) => shares.push(share));
		expect(found.notes).toEqual(wanted.notes);
		expect(Buffer.from(await found.blob.arrayBuffer()).equals(Buffer.from(await wanted.blob!.arrayBuffer()))).toBe(true);
		expect(shares.length).toBeGreaterThan(0);
		await expect(editSound("audio-fade", stereo(), { fadeIn: 0, fadeOut: 0 }, { format: "wav" })).rejects.toThrow("Both fades are 0");
	});

	test("cancel stops the worker", async () => {
		const control = new AbortController();
		const job = editSound("audio-pitch", { rate: RATE, channels: [tone(300, 120)] }, { semitones: 5, kind: "Music or mixed sound" }, { format: "wav" }, control.signal);
		setTimeout(() => control.abort(new Error("cancelled")), 100);
		const start = performance.now();
		await expect(job).rejects.toThrow("cancelled");
		expect(performance.now() - start).toBeLessThan(1000);
	});
});
