import type { Sound } from "./dsp";

export type WavDepth = 16 | 24 | 32;

/**
 * Writes a WAV file: 16 or 24 bit whole numbers, or 32 bit floating point. Samples outside -1 to 1 are cut off.
 * `whole` turns a sample into a whole number; Math.trunc is what the browser does by itself.
 *
 * The samples go through typed arrays, one channel after the other. A DataView checks its arguments on every call, which
 * made this the longest freeze of all audio tools: 2 seconds for a song.
 */
export function writeWav({ rate, channels }: Sound, depth: WavDepth = 16, whole: "round" | "trunc" = "round"): Blob {
	const count = channels.length, frames = channels[0]?.length ?? 0, width = depth / 8, size = frames * count * width;
	const buffer = new ArrayBuffer(44 + size), view = new DataView(buffer);
	const text = (at: number, letters: string) => { for (let index = 0; index < letters.length; index++) view.setUint8(at + index, letters.charCodeAt(index)); };
	text(0, "RIFF");
	view.setUint32(4, 36 + size, true);
	text(8, "WAVEfmt ");
	view.setUint32(16, 16, true);
	view.setUint16(20, depth === 32 ? 3 : 1, true);
	view.setUint16(22, count, true);
	view.setUint32(24, rate, true);
	view.setUint32(28, rate * count * width, true);
	view.setUint16(32, count * width, true);
	view.setUint16(34, depth, true);
	text(36, "data");
	view.setUint32(40, size, true);
	for (let channel = 0; channel < count; channel++) {
		const samples = channels[channel];
		// Typed arrays use the byte order of the device, which is little-endian, like WAV, wherever browsers run.
		if (depth === 32) fill32(new Float32Array(buffer, 44), samples, channel, count);
		else if (depth === 24) fill24(new Uint8Array(buffer, 44), samples, channel * 3, count * 3);
		else if (whole === "round") round16(new Int16Array(buffer, 44), samples, channel, count);
		else cut16(new Int16Array(buffer, 44), samples, channel, count);
	}
	return new Blob([buffer], { type: "audio/wav" });
}

function round16(target: Int16Array, samples: Float32Array, at: number, step: number) {
	for (let index = 0; index < samples.length; index++, at += step) {
		const sample = samples[index];
		target[at] = sample >= 0 ? (sample > 1 ? 32767 : Math.round(sample * 32767)) : sample < -1 ? -32768 : Math.round(sample * 32768);
	}
}

function cut16(target: Int16Array, samples: Float32Array, at: number, step: number) {
	for (let index = 0; index < samples.length; index++, at += step) {
		const sample = samples[index];
		target[at] = sample >= 0 ? (sample > 1 ? 32767 : sample * 32767) : sample < -1 ? -32768 : sample * 32768;
	}
}

function fill24(target: Uint8Array, samples: Float32Array, at: number, step: number) {
	for (let index = 0; index < samples.length; index++, at += step) {
		const sample = samples[index];
		const value = sample >= 0 ? (sample > 1 ? 8388607 : Math.round(sample * 8388607)) : sample < -1 ? -8388608 : Math.round(sample * 8388608);
		target[at] = value;
		target[at + 1] = value >> 8;
		target[at + 2] = value >> 16;
	}
}

function fill32(target: Float32Array, samples: Float32Array, at: number, step: number) {
	for (let index = 0; index < samples.length; index++, at += step) {
		const sample = samples[index];
		target[at] = sample > 1 ? 1 : sample < -1 ? -1 : sample;
	}
}
