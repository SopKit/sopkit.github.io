import type { Sound } from "./dsp";

/** Integrated loudness after ITU-R BS.1770-4: K-weighting, 400 ms blocks every 100 ms, a gate at -70 LUFS and a second one 10 LU under the average. */

interface Biquad {
	b: [number, number, number];
	a: [number, number];
}

/** The two filters of the standard, worked out for any sample rate. The standard lists them for 48 kHz only. */
export function weightingFilters(rate: number): [Biquad, Biquad] {
	const shelf = (): Biquad => {
		const k = Math.tan((Math.PI * 1681.974450955533) / rate), q = 0.7071752369554196;
		const high = 10 ** (3.999843853973347 / 20), mid = high ** 0.4996667741545416;
		const scale = 1 + k / q + k * k;
		return { b: [(high + (mid * k) / q + k * k) / scale, (2 * (k * k - high)) / scale, (high - (mid * k) / q + k * k) / scale], a: [(2 * (k * k - 1)) / scale, (1 - k / q + k * k) / scale] };
	};
	const highPass = (): Biquad => {
		const k = Math.tan((Math.PI * 38.13547087602444) / rate), q = 0.5003270373238773;
		const scale = 1 + k / q + k * k;
		return { b: [1, -2, 1], a: [(2 * (k * k - 1)) / scale, (1 - k / q + k * k) / scale] };
	};
	return [shelf(), highPass()];
}

function channelWeights(count: number): number[] {
	if (count === 4) return [1, 1, 1.41, 1.41];
	if (count === 5) return [1, 1, 1, 1.41, 1.41];
	// 5.1 and 7.1: the bass channel does not count.
	if (count >= 6) return [1, 1, 1, 0, 1.41, 1.41, 1.41, 1.41].slice(0, count);
	return Array(count).fill(1);
}

/** Loudness in LUFS, or undefined when the sound is shorter than 0.4 seconds or silent. */
export function integratedLoudness({ rate, channels }: Sound): number | undefined {
	const step = Math.round(rate / 10), length = channels[0].length, steps = Math.floor(length / step);
	if (steps < 4) return undefined;
	const [shelf, pass] = weightingFilters(rate), weights = channelWeights(channels.length);
	const energy = new Float64Array(steps);
	channels.forEach((samples, channel) => {
		const weight = weights[channel] ?? 0;
		if (!weight) return;
		let a1 = 0, a2 = 0, b1 = 0, b2 = 0;
		for (let index = 0; index < steps * step; index++) {
			const first = samples[index] - shelf.a[0] * a1 - shelf.a[1] * a2;
			const middle = shelf.b[0] * first + shelf.b[1] * a1 + shelf.b[2] * a2;
			a2 = a1;
			a1 = first;
			const second = middle - pass.a[0] * b1 - pass.a[1] * b2;
			const output = second - 2 * b1 + b2;
			b2 = b1;
			b1 = second;
			energy[(index / step) | 0] += weight * output * output;
		}
	});
	const blocks: number[] = [];
	for (let index = 0; index + 4 <= steps; index++) blocks.push((energy[index] + energy[index + 1] + energy[index + 2] + energy[index + 3]) / (4 * step));
	const level = (power: number) => -0.691 + 10 * Math.log10(power);
	const mean = (list: number[]) => list.reduce((sum, value) => sum + value, 0) / list.length;
	const audible = blocks.filter((power) => level(power) > -70);
	if (!audible.length) return undefined;
	const gate = level(mean(audible)) - 10;
	const kept = audible.filter((power) => level(power) > gate);
	return kept.length ? level(mean(kept)) : undefined;
}
