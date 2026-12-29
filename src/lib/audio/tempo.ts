import { pacer } from "./dsp";
import { hann, transform } from "./fft";

/**
 * Finds the tempo of music. Attacks are measured in ten frequency bands, so a hi-hat counts as well as a bass drum. The
 * beat length that repeats best over the whole part wins, and is then fitted to a hundredth of a beat per minute.
 */

export interface Tempo {
	bpm: number;
	/** Seconds from the start of the part to its first beat. */
	firstBeat: number;
	/** How well the attacks repeat at this tempo, from 0 to 1. */
	steadiness: number;
}

const WINDOW = 1024;
const BANDS = 10;

/** Strength of new attacks, 200 times a second or a little less. */
export async function attackCurve(samples: Float32Array, rate: number, signal?: AbortSignal): Promise<{ curve: Float64Array; perSecond: number }> {
	const hop = Math.round(rate / 200), frames = Math.max(0, Math.floor((samples.length - WINDOW) / hop));
	const window = hann(WINDOW), real = new Float64Array(WINDOW), imaginary = new Float64Array(WINDOW);
	const top = Math.min(rate / 2, 16000), pace = pacer(signal);
	const edges = Array.from({ length: BANDS + 1 }, (_, index) => Math.round((40 * (top / 40) ** (index / BANDS) * WINDOW) / rate));
	for (let index = 1; index <= BANDS; index++) edges[index] = Math.max(edges[index], edges[index - 1] + 1);
	const before = new Float64Array(BANDS), raw = new Float64Array(frames);
	for (let frame = 0; frame < frames; frame++) {
		for (let index = 0; index < WINDOW; index++) real[index] = samples[frame * hop + index] * window[index];
		imaginary.fill(0);
		transform(real, imaginary);
		let rise = 0;
		for (let band = 0; band < BANDS; band++) {
			let energy = 0;
			for (let bin = edges[band]; bin < edges[band + 1]; bin++) energy += real[bin] ** 2 + imaginary[bin] ** 2;
			// Close to how loud a sound seems: quiet attacks count, loud ones count more.
			const level = energy ** 0.3;
			if (frame) rise += Math.max(0, level - before[band]);
			before[band] = level;
		}
		raw[frame] = rise;
		if ((frame & 63) === 0) await pace();
	}
	// Taking away the local average leaves only what stands out from its neighbours.
	const reach = 40, curve = new Float64Array(frames);
	let sum = 0, from = 0, to = 0;
	for (let frame = 0; frame < frames; frame++) {
		while (to < Math.min(frames, frame + reach + 1)) sum += raw[to++];
		while (from < frame - reach) sum -= raw[from++];
		curve[frame] = Math.max(0, raw[frame] - (sum / (to - from)) * 1.2);
	}
	return { curve, perSecond: rate / hop };
}

function repeats(curve: Float64Array, lag: number): number {
	const base = Math.floor(lag), share = lag - base;
	let sum = 0;
	for (let index = 0; index + base + 1 < curve.length; index++) sum += curve[index] * (curve[index + base] * (1 - share) + curve[index + base + 1] * share);
	return sum / Math.max(1, curve.length - lag);
}

export async function findTempo(samples: Float32Array, rate: number, minimum: number, maximum: number, signal?: AbortSignal): Promise<Tempo | undefined> {
	const { curve: sharp, perSecond } = await attackCurve(samples, rate, signal);
	// A little blur (15 ms) forgives players who are not machines.
	const curve = sharp.map((value, index) => value * 0.4 + 0.3 * ((sharp[index - 1] ?? 0) + (sharp[index + 1] ?? 0)) );
	const power = repeats(curve, 0);
	if (!(power > 0)) return undefined;
	const strength = (bpm: number) => {
		const lag = (perSecond * 60) / bpm;
		let sum = 0, weights = 0;
		// Music repeats after two, four and eight beats. One and a half beats fit the eighth notes, but not these.
		for (const count of [1, 2, 4, 8]) {
			if (lag * count > curve.length * 0.6) break;
			sum += repeats(curve, lag * count);
			weights++;
		}
		return weights ? sum / weights / power : 0;
	};
	let best = { bpm: 0, score: 0 };
	for (let bpm = minimum; bpm <= maximum; bpm *= 1.0015) {
		// People tap most music between 80 and 160. The bend is gentle: a clear beat outside that range still wins.
		const score = strength(bpm) * Math.exp(-0.5 * (Math.log2(bpm / 120) / 1.2) ** 2);
		if (score > best.score) best = { bpm, score };
	}
	if (!best.score) return undefined;
	// Every steady beat also repeats at half its tempo. Take the faster one when it repeats almost as well.
	if (best.bpm * 2 <= maximum && repeats(curve, (perSecond * 30) / best.bpm) > 0.8 * repeats(curve, (perSecond * 60) / best.bpm)) best = { ...best, bpm: best.bpm * 2 };
	const wave = (bpm: number, harmonic: number) => {
		const turn = (2 * Math.PI * bpm * harmonic) / 60 / perSecond;
		let cos = 0, sin = 0;
		for (let index = 0; index < curve.length; index++) {
			if (!curve[index]) continue;
			cos += curve[index] * Math.cos(turn * index);
			sin += curve[index] * Math.sin(turn * index);
		}
		return [cos, sin] as const;
	};
	const fit = (bpm: number) => [1, 2, 3, 4].reduce((sum, harmonic) => sum + Math.hypot(...wave(bpm, harmonic)), 0);
	let bpm = best.bpm;
	for (const step of [0.5, 0.1, 0.02]) {
		let top = { bpm, fit: 0 };
		for (let count = -8; count <= 8; count++) {
			const value = fit(bpm + count * step);
			if (value > top.fit) top = { bpm: bpm + count * step, fit: value };
		}
		bpm = top.bpm;
	}
	bpm = Math.min(maximum, Math.max(minimum, bpm));
	const waves = [1, 2, 3, 4].map((harmonic) => wave(bpm, harmonic));
	let phase = 0, highest = -Infinity;
	for (let index = 0; index < 200; index++) {
		const angle = (2 * Math.PI * index) / 200;
		const value = waves.reduce((sum, [cos, sin], at) => sum + cos * Math.cos(angle * (at + 1)) + sin * Math.sin(angle * (at + 1)), 0);
		if (value > highest) [phase, highest] = [index / 200, value];
	}
	const beat = 60 / bpm;
	// An attack shows up in the curve when it enters the window, which is about half a window before its own time.
	const firstBeat = (((phase * beat + (WINDOW * 0.75) / rate) % beat) + beat) % beat;
	return { bpm, firstBeat, steadiness: Math.min(1, Math.max(0, strength(bpm))) };
}
