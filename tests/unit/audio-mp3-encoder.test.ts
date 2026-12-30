import { describe, expect, setDefaultTimeout, test } from "bun:test";
import { Mp3Encoder as OriginalEncoder } from "@breezystack/lamejs";
import { type Sound, changeRate } from "@/lib/audio/dsp";
import { MP3_BITRATES, encodeSound, inputRate, storedRate } from "@/lib/audio/mp3";
import { Mp3Encoder } from "@/lib/engines/lame/lame.js";

setDefaultTimeout(60_000);

const BLOCK = 1152;

/** Something for every part of the encoder: notes, drum hits, noise, silence, clipping and a side that is out of phase. */
function testSound(rate: number, seconds: number): Sound {
	const length = Math.round(rate * seconds);
	let seed = 7;
	const noise = () => {
		seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
		return seed / 2 ** 31 - 1;
	};
	const left = new Float32Array(length), right = new Float32Array(length);
	for (let index = 0; index < length; index++) {
		const time = index / rate, part = Math.floor(time / 0.75) % 4, beat = (time * 4) % 1;
		const chord = 0.2 * (Math.sin(1382 * time) + Math.sin(1741 * time) + Math.sin(2071 * time));
		const hit = Math.exp(-beat * 18) * noise();
		if (part === 0) { left[index] = chord; right[index] = -chord * 0.7; }
		else if (part === 1) { left[index] = chord + hit * 0.7; right[index] = hit; }
		else if (part === 2) { left[index] = 1.4 * Math.sin(400 * time * (1 + time)); right[index] = noise() * 0.3; }
	}
	return { rate, channels: [left, right] };
}

const toInt16 = (channel: Float32Array) => Int16Array.from(channel, (sample) => {
	const value = Math.max(-1, Math.min(1, sample));
	return Math.round(value * (value < 0 ? 32768 : 32767));
});

function encodeInOneRun(Encoder: typeof OriginalEncoder, { rate, channels }: Sound, bitrate: number): Buffer {
	const encoder = new Encoder(channels.length, rate, bitrate);
	const samples = channels.map(toInt16), parts: Uint8Array[] = [];
	for (let start = 0; start < samples[0].length; start += BLOCK) {
		const [left, right] = samples.map((channel) => channel.slice(start, start + BLOCK));
		parts.push(new Uint8Array(encoder.encodeBuffer(left, right)));
	}
	parts.push(new Uint8Array(encoder.flush()));
	return Buffer.concat(parts);
}

const mono = ({ rate, channels }: Sound): Sound => ({ rate, channels: [channels[0]] });

describe("the changed copy of lamejs writes the same bytes as the original", () => {
	for (const [rate, bitrate] of [[44100, 128], [44100, 320], [48000, 192], [32000, 64], [22050, 64], [16000, 96]]) {
		test(`${rate} Hz, ${bitrate} kbps`, () => {
			const sound = testSound(rate, 6);
			for (const source of [sound, mono(sound)]) {
				const expected = encodeInOneRun(OriginalEncoder, source, bitrate);
				expect(expected.length).toBeGreaterThan(rate / 10);
				expect(encodeInOneRun(Mp3Encoder, source, bitrate).equals(expected)).toBe(true);
			}
		});
	}
});

describe("several workers write the same file as one", () => {
	for (const [rate, bitrate, seconds] of [[44100, 192, 23.4], [44100, 320, 11], [48000, 128, 23.4], [32000, 96, 30], [44100, 128, 0.01]]) {
		test(`${seconds} s at ${rate} Hz, ${bitrate} kbps`, async () => {
			const sound = testSound(rate, seconds);
			const shares: number[] = [];
			const file = Buffer.from(await (await encodeSound(sound, bitrate, undefined, (share) => shares.push(share))).arrayBuffer());
			expect(file.equals(encodeInOneRun(OriginalEncoder, sound, bitrate))).toBe(true);
			expect(shares.at(-1)).toBe(1);
			expect(shares).toEqual(shares.toSorted((a, b) => a - b));
		});
	}

	test("a piece that starts in a quiet part after a loud one", async () => {
		// The encoder lowers its hearing threshold for about two seconds after loud sound, and the first join is at 5.1 s.
		const { rate, channels } = testSound(44100, 11);
		for (const channel of channels) for (let index = 0; index < channel.length; index++) {
			const time = index / rate;
			if (time > 3.8 && time < 4.8) channel[index] = 0;
			else if (time >= 4.8 && time < 6.5) channel[index] = channels[0][index % 30000] * 0.002;
		}
		const file = Buffer.from(await (await encodeSound({ rate, channels }, 192)).arrayBuffer());
		expect(file.equals(encodeInOneRun(OriginalEncoder, { rate, channels }, 192))).toBe(true);
	});

	test("a cancelled job stops", async () => {
		const control = new AbortController();
		const job = encodeSound(testSound(44100, 60), 192, control.signal);
		setTimeout(() => control.abort(new Error("cancelled")), 50);
		await expect(job).rejects.toThrow("cancelled");
	});
});

describe("stereo at a low bit rate", () => {
	const RATES = [[44100, 48000, 32000], [22050, 24000, 16000]];

	test("storedRate gives the rate that the encoder writes into the file", () => {
		for (const rate of RATES.flat()) {
			for (const channels of [1, 2]) {
				for (const bitrate of MP3_BITRATES) {
					const encoder = new OriginalEncoder(channels, rate, bitrate), silence = new Int16Array(BLOCK);
					let frame = new Uint8Array();
					while (!frame.length) frame = new Uint8Array(encoder.encodeBuffer(silence, silence));
					const written = RATES[frame[1] & 8 ? 0 : 1][(frame[2] >> 2) & 3];
					expect([rate, channels, bitrate, storedRate(rate, channels, bitrate)]).toEqual([rate, channels, bitrate, written]);
				}
			}
		}
	});

	for (const [from, bitrate, to] of [[44100, 64, 24000], [44100, 96, 32000], [48000, 96, 32000], [48000, 64, 48000]]) {
		test(`${from} Hz at ${bitrate} kbps: the encoder gets ${to} Hz`, async () => {
			expect(inputRate(from, 2, bitrate)).toBe(to);
			const sound = testSound(from, 9);
			const file = Buffer.from(await (await encodeSound(sound, bitrate)).arrayBuffer());
			expect(file.equals(encodeInOneRun(OriginalEncoder, await changeRate(sound, to), bitrate))).toBe(true);
			// A file that holds sound uses most of its bytes for it. The silent files of the old way were nearly all zeros.
			expect(file.filter((byte) => byte === 0).length / file.length).toBeLessThan(0.3);
		});
	}
});
