/** White, pink and brown noise as loops without an audible joint. */

export type NoiseColor = "white" | "pink" | "brown";

/** Root mean square level of every loop. Peaks of pink and brown noise stay below 1 at this level. */
export const NOISE_RMS = 0.18;
const JOINT_SECONDS = 0.05;
/** Brown noise is rolled off below this, where speakers only waste power. */
const BROWN_LOW_HZ = 25;

function makeFilter(color: NoiseColor, rate: number): (white: number) => number {
	if (color === "white") return (white) => white;
	if (color === "pink") {
		// Paul Kellet's filter: within a fraction of a decibel of -3 dB per octave above 10 Hz at 44.1 kHz.
		const poles = [0.99886, 0.99332, 0.969, 0.8665, 0.55, -0.7616];
		const gains = [0.0555179, 0.0750759, 0.153852, 0.3104856, 0.5329522, -0.016898];
		const state = [0, 0, 0, 0, 0, 0];
		let late = 0;
		return (white) => {
			let sum = white * 0.5362 + late;
			for (let i = 0; i < poles.length; i++) {
				state[i] = state[i] * poles[i] + white * gains[i];
				sum += state[i];
			}
			late = white * 0.115926;
			return sum;
		};
	}
	const pole = Math.exp((-2 * Math.PI * BROWN_LOW_HZ) / rate);
	let low = 0;
	let high = 0;
	let before = 0;
	return (white) => {
		low = low * pole + white;
		high = pole * (high + low - before);
		before = low;
		return high;
	};
}

export function noiseLoop(color: NoiseColor, rate: number, seconds: number, random: () => number = Math.random): Float32Array<ArrayBuffer> {
	const length = Math.round(rate * seconds);
	const joint = Math.round(rate * JOINT_SECONDS);
	const filter = makeFilter(color, rate);
	// Let the filters settle before keeping anything.
	for (let i = 0; i < rate / 4; i++) filter(random() * 2 - 1);
	const raw = new Float32Array(length + joint);
	for (let i = 0; i < raw.length; i++) raw[i] = filter(random() * 2 - 1);
	const loop = raw.slice(0, length);
	// The start is a cross-fade from what would have followed the end, at constant power.
	for (let i = 0; i < joint; i++) {
		const angle = (i / joint) * (Math.PI / 2);
		loop[i] = raw[length + i] * Math.cos(angle) + raw[i] * Math.sin(angle);
	}
	let energy = 0;
	for (const value of loop) energy += value * value;
	const scale = NOISE_RMS / Math.sqrt(energy / length);
	for (let i = 0; i < length; i++) loop[i] = Math.max(-1, Math.min(1, loop[i] * scale));
	return loop;
}

/** Slider position to gain. Squared, because equal steps of plain gain do not sound equal. */
export const sliderGain = (percent: number) => (Math.min(100, Math.max(0, percent)) / 100) ** 2;

/** Repeats a loop up to a length, with a short fade at both ends of the file. */
export function repeatLoop(loop: Float32Array, length: number, gain: number, fadeSamples: number): Float32Array {
	const out = new Float32Array(length);
	for (let i = 0; i < length; i++) out[i] = loop[i % loop.length] * gain * Math.min(1, i / fadeSamples, (length - 1 - i) / fadeSamples);
	return out;
}
