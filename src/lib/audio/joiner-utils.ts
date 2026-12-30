import { writeWav } from "./wav";

export interface ConcatenatedTrackSlot {
	startTime: number;
	duration: number;
}

/**
 * Computes sequential start offsets for concatenating audio buffers back-to-back.
 */
export function computeConcatenationSchedule(durations: number[]): ConcatenatedTrackSlot[] {
	let offset = 0;
	return durations.map((rawDuration) => {
		const duration = Number.isFinite(rawDuration) && rawDuration > 0 ? rawDuration : 0;
		const slot = { startTime: offset, duration };
		offset += duration;
		return slot;
	});
}

/**
 * Encodes interleaved 16-bit PCM WAV data from per-channel Float32 sample arrays.
 */
export function encodeWavPcm16(channels: Float32Array[], sampleRate: number): Blob {
	return writeWav({ rate: sampleRate, channels }, 16, "trunc");
}
