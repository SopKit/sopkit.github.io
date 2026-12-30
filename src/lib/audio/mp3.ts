import type { MediaInfo } from "./containers";
import { MAX_DECODED_BYTES, decodeAacFrames, decodedBytes, inspectSound, openSound } from "./decode";
import { type Progress, type Sound, changeRate, mp3Rate, resampleTo, toMono, toStereo } from "./dsp";

export { mp3Rate };

export const MP3_BITRATES = [64, 96, 128, 160, 192, 256, 320] as const;

/** The rate of the finished file. Stereo at 64 and 96 kbps has too few bits for high sounds, so the encoder lowers the rate. */
export function storedRate(rate: number, channels: number, bitrate: number): number {
	if (channels < 2) return rate;
	return bitrate <= 64 ? Math.min(rate, 24000) : bitrate <= 96 ? Math.min(rate, 32000) : rate;
}

/**
 * The rate to give to the encoder. Its own rate converter only works when it halves the rate. For 44,100 Hz stereo it
 * wrote silence at 64 kbps, and at 96 kbps noise 20 dB under the sound. In those cases the rate is changed before.
 */
export function inputRate(rate: number, channels: number, bitrate: number): number {
	const stored = storedRate(rate, channels, bitrate);
	return rate % stored ? stored : rate;
}

type Encoder = { write: (channels: Float32Array[]) => Promise<void>; finish: () => Promise<Blob>; close: () => void };

/** Samples per channel in one MP3 frame. */
const BLOCK = 1152;
/** At 44,100 Hz, 49 frames together take a whole number of bytes, so a piece that starts there has its padding in the right place. */
const CYCLE = 49;
/**
 * Blocks encoded before a piece and thrown away. An MP3 encoder remembers the sound before a frame, but not for long, and
 * this encoder never lets frames share space (no bit reservoir). Its longest memory is the hearing threshold, which sinks
 * by at most 7.5% per frame in a quiet part and reaches its lowest value after 95 frames. After 98 blocks (2.6 s at
 * 44,100 Hz) the encoder writes the same bytes as one that has run from the start.
 */
const LEAD = CYCLE * 2;
/** Longer pieces waste less on the lead, shorter ones share out better between the workers. */
const LONGEST_PIECE = CYCLE * 20;
const SHORTEST_PIECE = CYCLE * 4;
/** Each worker needs a few megabytes, and a phone has not much more than eight cores to run them on. */
const MOST_WORKERS = 8;

type Hand = { worker: Worker; piece?: { index: number; blocks: number }; /** Number of the last piece this worker was given. */ latest: number };

/**
 * Cuts the sound into pieces and encodes them in several workers at once. The joined file is the same, byte for byte, as
 * one made in a single run. `length` is the number of samples to expect; it only decides how the work is shared out.
 */
function startEncoder(channels: number, rate: number, bitrate: number, length: number, signal?: AbortSignal, onProgress?: Progress): Encoder {
	const total = Math.max(1, Math.ceil(length / BLOCK));
	// Pieces only fit together when one block of samples is one block of the file, so not when the encoder changes the rate.
	const crew = storedRate(rate, channels, bitrate) !== rate ? 1 : Math.max(1, Math.min(MOST_WORKERS, (navigator.hardwareConcurrency || 2) - 1, Math.ceil(total / SHORTEST_PIECE)));
	const pieceBlocks = Math.min(LONGEST_PIECE, Math.max(SHORTEST_PIECE, Math.ceil(total / crew / 3 / CYCLE) * CYCLE));
	const hands: Hand[] = [];
	const files: Uint8Array<ArrayBuffer>[] = [];
	const underWay = new Map<number, number>();
	let finished = 0, sent = 0, broken: { reason: unknown } | undefined;
	let wake: (() => void) | undefined;
	const fail = (reason: unknown) => {
		broken ??= { reason };
		wake?.();
	};
	const stop = () => fail(signal?.reason);
	signal?.addEventListener("abort", stop, { once: true });
	if (signal?.aborted) stop();
	/** Waits until `ready` returns something. It is asked again each time a worker has finished or something went wrong. */
	const until = async <T>(ready: () => T | undefined): Promise<T> => {
		for (;;) {
			if (broken) throw broken.reason;
			const found = ready();
			if (found !== undefined) return found;
			await new Promise<void>((resolve) => { wake = resolve; });
		}
	};
	const hire = (): Hand => {
		const worker = new Worker(new URL("../engines/mp3-worker.js", import.meta.url), { type: "module" });
		const hand: Hand = { worker, latest: -2 };
		worker.onmessage = ({ data }: MessageEvent<{ blocks?: number; bytes?: Uint8Array<ArrayBuffer>; error?: string }>) => {
			const { piece } = hand;
			if (data.error !== undefined || !piece) return fail(new Error(data.error));
			if (data.blocks !== undefined) underWay.set(piece.index, data.blocks);
			else if (data.bytes) {
				files[piece.index] = data.bytes;
				finished += piece.blocks;
				underWay.delete(piece.index);
				hand.piece = undefined;
				wake?.();
			}
			onProgress?.(Math.min(1, [...underWay.values()].reduce((sum, blocks) => sum + blocks, finished) / total));
		};
		worker.onerror = (event) => fail(new Error(event.message || "The MP3 encoder could not start. Reload the page and try again."));
		worker.postMessage({ start: { channels, rate, bitrate } });
		hands.push(hand);
		return hand;
	};
	const leadOf = (index: number) => (index ? LEAD : 0);
	const send = async (samples: Float32Array[], last: boolean) => {
		const hand = await until(() => hands.find((other) => !other.piece) ?? (hands.length < crew ? hire() : undefined));
		const index = sent++, lead = leadOf(index);
		// A worker that goes on where it stopped is warm already.
		const follows = hand.latest === index - 1;
		const ready = follows && lead ? samples.map((channel) => channel.slice(lead * BLOCK)) : samples;
		hand.piece = { index, blocks: Math.ceil(samples[0].length / BLOCK) - lead };
		hand.latest = index;
		hand.worker.postMessage({ samples: ready, lead: follows ? 0 : lead, follows, last }, ready.map((channel) => channel.buffer));
	};

	/** What is left from the last write: the lead of the next piece and the samples after it. */
	let held = Array.from({ length: channels }, () => new Float32Array(0));
	return {
		async write(samples) {
			const kept = held[0].length, end = kept + samples[0].length;
			const read = (from: number, to: number) => held.map((channel, index) => {
				const part = new Float32Array(to - from);
				part.set(channel.subarray(from, to));
				if (to > kept) part.set(samples[index].subarray(Math.max(0, from - kept), to - kept), Math.max(0, kept - from));
				return part;
			});
			let from = 0;
			for (;;) {
				const lead = leadOf(sent), to = from + (lead + pieceBlocks) * BLOCK;
				if (to > end) break;
				await send(read(from, to), false);
				from = to - LEAD * BLOCK;
			}
			held = read(from, end);
		},
		async finish() {
			await send(held, true);
			await until(() => (hands.every((hand) => !hand.piece) ? true : undefined));
			return new Blob(files, { type: "audio/mpeg" });
		},
		close() {
			signal?.removeEventListener("abort", stop);
			for (const { worker } of hands) worker.terminate();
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
export async function encodeSound(sound: Sound, bitrate: number, signal?: AbortSignal, onProgress?: Progress): Promise<Blob> {
	const { rate, channels } = await changeRate(sound, inputRate(sound.rate, sound.channels.length, bitrate), signal);
	const encoder = startEncoder(channels.length, rate, bitrate, channels[0].length, signal, onProgress);
	try {
		await encoder.write(channels);
		return await encoder.finish();
	} finally {
		encoder.close();
	}
}

/**
 * Decodes and encodes a long AAC recording in pieces of about four minutes, so memory use does not grow with length.
 * Frames are independent of the container, so neighbouring pieces meet at the exact sample.
 */
async function convertInPieces(info: MediaInfo, options: Mp3Options, signal?: AbortSignal, onProgress?: Progress): Promise<Mp3Result> {
	const track = info.aac;
	if (!track) throw new Error("No AAC track.");
	const frames = await track.readFrames(signal);
	const sourceRate = track.config.outputRate;
	const step = Math.max(1, Math.round((240 * sourceRate) / track.frameLength));
	const total = frames.length * track.frameLength - track.delay;
	let encoder: Encoder | undefined;
	let samples = 0, channelCount = 0, rate = 0;
	try {
		for (let from = 0; from < frames.length; from += step) {
			signal?.throwIfAborted();
			const to = Math.min(frames.length, from + step);
			// One frame on each side gives the rate converter the sound beyond the edges of a piece.
			const first = Math.max(0, from - 1), last = Math.min(frames.length, to + 1);
			const decoded = await decodeAacFrames(track, frames, first, last);
			let piece = options.mono ? toMono(decoded) : toStereo(decoded);
			// The container can be wrong about the number of channels, so the rate waits for the first decoded piece.
			channelCount ||= piece.channels.length;
			rate ||= inputRate(options.rate || mp3Rate(sourceRate), channelCount, options.bitrate);
			const ratio = sourceRate / rate;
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
			encoder ??= startEncoder(channelCount, rate, options.bitrate, total / ratio, signal, onProgress);
			await encoder.write(piece.channels);
			samples += piece.channels[0].length;
		}
		if (!encoder) throw new Error("The sound track is empty.");
		return { blob: await encoder.finish(), seconds: samples / rate, rate: storedRate(rate, channelCount, options.bitrate), channels: channelCount, bitrate: options.bitrate };
	} finally {
		encoder?.close();
	}
}

/** Converts one audio or video file. `onProgress` gets a share from 0 to 1. */
export async function convertToMp3(file: File, options: Mp3Options, signal?: AbortSignal, onProgress?: Progress): Promise<Mp3Result> {
	const info = await inspectSound(file);
	const size = decodedBytes(info) ?? 0;
	// 0.4 GB of samples is about 20 minutes of stereo.
	if (info.aac && size > MAX_DECODED_BYTES / 4) return convertInPieces(info, options, signal, onProgress);
	const wanted = options.rate || mp3Rate(info.sound?.rate ?? 48000);
	const decoded = await openSound(file, { rate: inputRate(wanted, options.mono ? 1 : (info.sound?.channels ?? 1), options.bitrate), info, signal });
	onProgress?.(0.3);
	const mixed = options.mono ? toMono(decoded) : toStereo(decoded);
	const channels = mixed.channels.length, rate = inputRate(wanted, channels, options.bitrate);
	const sound = await changeRate(mixed, rate, signal);
	const blob = await encodeSound(sound, options.bitrate, signal, (share) => onProgress?.(0.3 + 0.7 * share));
	return { blob, seconds: sound.channels[0].length / rate, rate: storedRate(rate, channels, options.bitrate), channels, bitrate: options.bitrate };
}
