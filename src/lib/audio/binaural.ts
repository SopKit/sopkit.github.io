/** Two steady tones, one per ear. */

export const CARRIER_MIN = 60;
export const CARRIER_MAX = 1000;
export const BEAT_MIN = 0.5;
export const BEAT_MAX = 40;
export const BINAURAL_LEVEL = 0.5;

export function earFrequencies(carrier: number, beat: number): { left: number; right: number } {
	return { left: carrier, right: Math.round((carrier + beat) * 1000) / 1000 };
}

/**
 * Samples for a file. Both tones start at zero, and with frequencies in steps
 * of 0.1 Hz every multiple of 10 seconds holds whole waves, so it loops cleanly.
 */
export function renderBinaural(carrier: number, beat: number, seconds: number, rate: number, gain: number): [Float32Array, Float32Array] {
	const { left, right } = earFrequencies(carrier, beat);
	const channel = (hz: number) =>
		Float32Array.from({ length: Math.round(seconds * rate) }, (_, i) => Math.sin(2 * Math.PI * ((hz * i) / rate % 1)) * BINAURAL_LEVEL * gain);
	return [channel(left), channel(right)];
}
