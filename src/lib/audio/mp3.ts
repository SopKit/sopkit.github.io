import type { MediaInfo } from "./containers";
import { MAX_DECODED_BYTES, decodeAacFrames, decodedBytes, inspectSound, openSound } from "./decode";
import { type Sound, changeRate, resampleTo, toMono, toStereo } from "./dsp";

/** Rates that every MP3 player handles. Other sources are converted to the nearest family member. */
export function mp3Rate(source: number): number {
	if ([32000, 44100, 48000].includes(source)) return source;
	return source % 11025 === 0 ? 44100 : 48000;
}

export const MP3_BITRATES = [64, 96, 128, 160, 192, 256, 320] as const;

type Encoder = { write: (channels: Float32Array[]) => Promise<void>; finish: () => Promise<Blob>; close: () => void };

function startEncoder(channels: number, rate: number, bitrate: number, signal?: AbortSignal): Encoder {
	const worker = new Worker(new URL("../engines/mp3-worker.js", import.meta.url), { type: "module" });
	let settle: { resolve: (data: { chunks?: Uint8Array<ArrayBuffer>[] }) => void; reject: (reason: unknown) => void } | undefined;
	const stop = () => settle?.reject(signal?.reason);
	signal?.addEventListener("abort", stop, { once: true });
	worker.onmessage = ({ data }) => (data.error ? settle?.reject(new Error(data.error)) : settle?.resolve(data));
	worker.onerror = (event) => settle?.reject(new Error(event.message || "The MP3 encoder could not start. Reload the page and try again."));
	const ask = (message: unknown, transfer: Transferable[] = []) =>
		new Promise<{ chunks?: Uint8Array<ArrayBuffer>[] }>((resolve, reject) => {
			if (signal?.aborted) return reject(signal.reason);
			settle = { resolve, reject };
			worker.postMessage(message, transfer);
		});
	worker.postMessage({ start: { channels, rate, bitrate } });
	return {
		async write(samples) {
			const copies = samples.map((channel) => channel.slice());
			await ask({ samples: copies }, copies.map((channel) => channel.buffer));
		},
		async finish() {
			const { chunks = [] } = await ask({ end: true });
			return new Blob(chunks, { type: "audio/mpeg" });
		},
		close() {
			signal?.removeEventListener("abort", stop);
			worker.terminate();
		},
	};
}

export type Mp3Options = {
	/** 0 keeps the rate of the source when MP3 allows it. */
	rate: number;
	bitrate: number;
	mono: boolean;
};

export type Mp3Result = { blob: Blob; seconds: number; rate: number; channels: number; bitrate: number };

/** Encodes sound that is already in memory. */
export async function encodeSound(sound: Sound, bitrate: number, signal?: AbortSignal, onProgress?: (share: number) => void): Promise<Blob> {
	const { rate, channels } = sound;
	const encoder = startEncoder(channels.length, rate, bitrate, signal);
	try {
		const length = channels[0].length, block = rate * 10;
		for (let start = 0; start < length; start += block) {
			await encoder.write(channels.map((channel) => channel.subarray(start, start + block)));
			onProgress?.(Math.min(1, (start + block) / length));
		}
		return await encoder.finish();
	} finally {
		encoder.close();
	}
}

/**
 * Decodes and encodes a long AAC recording in pieces of about four minutes, so memory use does not grow with length.
 * Frames are independent of the container, so neighbouring pieces meet at the exact sample.
 */
async function convertInPieces(info: MediaInfo, options: Mp3Options, signal?: AbortSignal, onProgress?: (share: number) => void): Promise<Mp3Result> {
	const track = info.aac;
	if (!track) throw new Error("No AAC track.");
	const frames = await track.readFrames(signal);
	const sourceRate = track.config.outputRate;
	const rate = options.rate || mp3Rate(sourceRate);
	const step = Math.max(1, Math.round((240 * sourceRate) / track.frameLength));
	const ratio = sourceRate / rate;
	// One frame on each side gives the rate converter the sound beyond the edges of a piece.
	const margin = ratio === 1 ? 0 : 1;
	const total = frames.length * track.frameLength - track.delay;
	let encoder: Encoder | undefined;
	let samples = 0, channelCount = 0;
	try {
		for (let from = 0; from < frames.length; from += step) {
			signal?.throwIfAborted();
			const to = Math.min(frames.length, from + step);
			const first = Math.max(0, from - margin), last = Math.min(frames.length, to + margin);
			const decoded = await decodeAacFrames(track, frames, first, last);
			let piece = options.mono ? toMono(decoded) : toStereo(decoded);
			// Positions in the recording, counted after the encoder start-up samples that the file says to skip.
			const base = first * track.frameLength - track.delay;
			const start = Math.max(0, from * track.frameLength - track.delay), end = Math.min(total, to * track.frameLength - track.delay);
			if (ratio === 1) piece = { rate, channels: piece.channels.map((channel) => channel.subarray(start - base, end - base)) };
			else {
				const out = Math.ceil(start / ratio), length = Math.ceil(end / ratio) - out;
				const channels: Float32Array[] = [];
				for (const channel of piece.channels) channels.push(await resampleTo(channel, length, signal, { first: out * ratio - base, step: ratio }));
				piece = { rate, channels };
			}
			channelCount ||= piece.channels.length;
			encoder ??= startEncoder(channelCount, rate, options.bitrate, signal);
			await encoder.write(piece.channels);
			samples += piece.channels[0].length;
			onProgress?.(to / frames.length);
		}
		if (!encoder) throw new Error("The sound track is empty.");
		return { blob: await encoder.finish(), seconds: samples / rate, rate, channels: channelCount, bitrate: options.bitrate };
	} finally {
		encoder?.close();
	}
}

/** Converts one audio or video file. `onProgress` gets a share from 0 to 1. */
export async function convertToMp3(file: File, options: Mp3Options, signal?: AbortSignal, onProgress?: (share: number) => void): Promise<Mp3Result> {
	const info = await inspectSound(file);
	const size = decodedBytes(info) ?? 0;
	// 0.4 GB of samples is about 20 minutes of stereo.
	if (info.aac && size > MAX_DECODED_BYTES / 4) return convertInPieces(info, options, signal, onProgress);
	const rate = options.rate || mp3Rate(info.sound?.rate ?? 48000);
	const decoded = await openSound(file, { rate, info, signal });
	onProgress?.(0.3);
	const mixed = options.mono ? toMono(decoded) : toStereo(decoded);
	const sound = await changeRate(mixed, rate, signal);
	const blob = await encodeSound(sound, options.bitrate, signal, (share) => onProgress?.(0.3 + 0.7 * share));
	return { blob, seconds: sound.channels[0].length / rate, rate, channels: sound.channels.length, bitrate: options.bitrate };
}
