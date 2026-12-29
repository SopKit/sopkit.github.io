/**
 * Pitch detection and note names for the guitar tuner.
 *
 * The detector is the normalised square difference function of McLeod and
 * Wyvill ("A smarter way to find pitch", 2005): it scores every possible period
 * from -1 to 1 and takes the first strong peak. It follows the repeat of the
 * whole wave, so it still finds a low string whose fundamental a small
 * microphone does not pick up.
 */

export interface Pitch {
	hz: number;
	/** 0 to 1: how exactly the wave repeats. Noise and chords score low. */
	clarity: number;
	/** Root mean square level of the samples. */
	level: number;
}

export interface PitchOptions {
	minHz: number;
	maxHz: number;
	/** Below this level the input counts as silence. */
	minLevel?: number;
	minClarity?: number;
}

const COARSE_STEP = 4;
const PEAK_SHARE = 0.88;

function similarity(samples: Float32Array, lag: number, window: number): number {
	let product = 0;
	let energy = 0;
	for (let i = 0; i < window; i++) {
		const a = samples[i];
		const b = samples[i + lag];
		product += a * b;
		energy += a * a + b * b;
	}
	return energy > 0 ? (2 * product) / energy : 0;
}

/** Highest point of the parabola through three neighbouring values. */
function peakOffset(before: number, at: number, after: number): number {
	const bend = before - 2 * at + after;
	return bend < 0 ? (before - after) / (2 * bend) : 0;
}

export function detectPitch(input: Float32Array, sampleRate: number, options: PitchOptions): Pitch | null {
	const { minHz, maxHz, minLevel = 0.002, minClarity = 0.9 } = options;
	let mean = 0;
	for (const value of input) mean += value;
	mean /= input.length || 1;
	const samples = Float32Array.from(input, (value) => value - mean);
	let energy = 0;
	for (const value of samples) energy += value * value;
	const level = Math.sqrt(energy / (samples.length || 1));
	if (!(level >= minLevel)) return null;

	const maxLag = Math.ceil(sampleRate / minHz);
	const minLag = Math.max(2, Math.floor(sampleRate / maxHz));
	const window = samples.length - maxLag - 2;
	if (window < maxLag) return null;

	// First pass on every fourth sample, to find the right peak cheaply.
	const small = new Float32Array(Math.floor(samples.length / COARSE_STEP));
	for (let i = 0; i < small.length; i++) {
		let sum = 0;
		for (let j = 0; j < COARSE_STEP; j++) sum += samples[i * COARSE_STEP + j];
		small[i] = sum / COARSE_STEP;
	}
	const coarseMax = Math.ceil(maxLag / COARSE_STEP) + 1;
	const coarseWindow = small.length - coarseMax - 1;
	const scores = new Float32Array(coarseMax + 1);
	for (let lag = 0; lag <= coarseMax; lag++) scores[lag] = similarity(small, lag, coarseWindow);

	// Skip the peak at lag 0, then keep the best point of every hill above zero.
	let lag = 1;
	while (lag <= coarseMax && scores[lag] > 0) lag++;
	const peaks: number[] = [];
	let best = -1;
	for (; lag <= coarseMax; lag++) {
		if (scores[lag] > 0) {
			if (best < 0 || scores[lag] > scores[best]) best = lag;
		} else if (best >= 0) {
			peaks.push(best);
			best = -1;
		}
	}
	if (best >= 0 && best < coarseMax) peaks.push(best);
	const usable = peaks.filter((peak) => peak * COARSE_STEP >= minLag - COARSE_STEP);
	if (!usable.length) return null;
	const top = Math.max(...usable.map((peak) => scores[peak]));
	const chosen = usable.find((peak) => scores[peak] >= top * PEAK_SHARE);
	if (chosen === undefined) return null;

	// Second pass on all samples around that peak.
	const from = Math.max(2, (chosen - 1) * COARSE_STEP - 2);
	const to = Math.min(maxLag + 1, (chosen + 1) * COARSE_STEP + 2);
	const fine = new Map<number, number>();
	const score = (at: number) => {
		let value = fine.get(at);
		if (value === undefined) {
			value = similarity(samples, at, window);
			fine.set(at, value);
		}
		return value;
	};
	let peak = from;
	for (let at = from; at <= to; at++) if (score(at) > score(peak)) peak = at;
	const clarity = score(peak);
	if (clarity < minClarity) return null;
	const period = peak + peakOffset(score(peak - 1), clarity, score(peak + 1));
	const hz = sampleRate / period;
	if (hz < minHz || hz > maxHz) return null;
	return { hz, clarity: Math.min(1, clarity), level };
}

export const NOTE_NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"] as const;

/** Frequency of a MIDI note in equal temperament. A4 is note 69. */
export function noteHz(midi: number, a4 = 440): number {
	return a4 * 2 ** ((midi - 69) / 12);
}

const FLAT_NAMES: Record<string, string> = { "C♯": "D♭", "F♯": "G♭" };

export function noteName(midi: number, flats = false): string {
	const name = NOTE_NAMES[((midi % 12) + 12) % 12];
	return `${(flats && FLAT_NAMES[name]) || name}${Math.floor(midi / 12) - 1}`;
}

export function centsBetween(hz: number, target: number): number {
	return 1200 * Math.log2(hz / target);
}

export interface Tuning {
	id: string;
	name: string;
	/** MIDI notes from the lowest string to the highest, or in string order for the ukulele. Empty for chromatic. */
	strings: number[];
	/** Spell the black keys as flats, as the name of the tuning does. */
	flats?: boolean;
}

export const TUNINGS: Tuning[] = [
	{ id: "standard", name: "Guitar, standard (E A D G B E)", strings: [40, 45, 50, 55, 59, 64] },
	{ id: "drop-d", name: "Guitar, drop D (D A D G B E)", strings: [38, 45, 50, 55, 59, 64] },
	{ id: "half-step-down", name: "Guitar, half step down (E♭ A♭ D♭ G♭ B♭ E♭)", strings: [39, 44, 49, 54, 58, 63], flats: true },
	{ id: "full-step-down", name: "Guitar, full step down (D G C F A D)", strings: [38, 43, 48, 53, 57, 62] },
	{ id: "dadgad", name: "Guitar, DADGAD", strings: [38, 45, 50, 55, 57, 62] },
	{ id: "open-g", name: "Guitar, open G (D G D G B D)", strings: [38, 43, 50, 55, 59, 62] },
	{ id: "bass", name: "Bass, 4 strings (E A D G)", strings: [28, 33, 38, 43] },
	{ id: "ukulele", name: "Ukulele (G C E A)", strings: [67, 60, 64, 69] },
	{ id: "chromatic", name: "Any note (chromatic)", strings: [] },
];

export interface NoteMatch {
	midi: number;
	/** Position in the tuning, or -1 in chromatic mode. */
	string: number;
	target: number;
	cents: number;
}

/** The string (or, in chromatic mode, the note) closest to a pitch, measured in cents and not in Hz. */
export function matchNote(hz: number, tuning: Tuning, a4 = 440, onlyString = -1): NoteMatch {
	if (!tuning.strings.length) {
		const midi = Math.round(69 + 12 * Math.log2(hz / a4));
		const target = noteHz(midi, a4);
		return { midi, string: -1, target, cents: centsBetween(hz, target) };
	}
	const candidates = tuning.strings.map((midi, string) => {
		const target = noteHz(midi, a4);
		return { midi, string, target, cents: centsBetween(hz, target) };
	});
	if (candidates[onlyString]) return candidates[onlyString];
	return candidates.reduce((a, b) => (Math.abs(b.cents) < Math.abs(a.cents) ? b : a));
}

export const IN_TUNE_CENTS = 5;

export function tuningAdvice(cents: number): { state: "in-tune" | "low" | "high"; text: string } {
	if (Math.abs(cents) <= IN_TUNE_CENTS) return { state: "in-tune", text: "In tune" };
	const low = cents < 0;
	const action = low ? "Too low: tighten the string" : "Too high: loosen the string";
	if (Math.abs(cents) < 100) return { state: low ? "low" : "high", text: action };
	const semitones = Math.abs(cents) / 100;
	return { state: low ? "low" : "high", text: `${action}. It is ${semitones.toFixed(1)} semitones off` };
}

export function median(values: number[]): number {
	const sorted = [...values].sort((a, b) => a - b);
	const middle = sorted.length >> 1;
	return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/** Search range that covers a tuning with room for a slack or over-tight string. */
export function pitchRange(tuning: Tuning, a4 = 440): { minHz: number; maxHz: number } {
	if (!tuning.strings.length) return { minHz: 27, maxHz: 1200 };
	const notes = tuning.strings.map((midi) => noteHz(midi, a4));
	return { minHz: Math.min(...notes) * 0.7, maxHz: Math.max(...notes) * 1.6 };
}
