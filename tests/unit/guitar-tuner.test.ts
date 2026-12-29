import { describe, expect, it } from "bun:test";
import { TUNINGS, centsBetween, detectPitch, matchNote, median, noteHz, noteName, pitchRange, tuningAdvice } from "../../src/lib/audio/tuner";

const RATE = 48000;

/** A plucked-string shape: decaying harmonics with the given strengths. */
function pluck(hz: number, harmonics: number[], length = 8192, rate = RATE): Float32Array {
	return Float32Array.from({ length }, (_, i) => {
		const t = i / rate;
		return harmonics.reduce((sum, strength, n) => sum + strength * Math.exp(-t * (1 + n)) * Math.sin(2 * Math.PI * hz * (n + 1) * t + n * 0.7), 0) * 0.2;
	});
}

const tuning = (id: string) => TUNINGS.find((item) => item.id === id)!;
const error = (samples: Float32Array, hz: number, id = "standard", rate = RATE) => {
	const found = detectPitch(samples, rate, pitchRange(tuning(id)));
	return found ? centsBetween(found.hz, hz) : Number.NaN;
};

describe("note frequencies", () => {
	it("matches the published equal-temperament values", () => {
		// Standard guitar strings at A4 = 440 Hz.
		expect(tuning("standard").strings.map((midi) => noteHz(midi).toFixed(2))).toEqual(["82.41", "110.00", "146.83", "196.00", "246.94", "329.63"]);
		expect(tuning("standard").strings.map(noteName)).toEqual(["E2", "A2", "D3", "G3", "B3", "E4"]);
		expect(tuning("bass").strings.map((midi) => noteHz(midi).toFixed(2))).toEqual(["41.20", "55.00", "73.42", "98.00"]);
		expect(tuning("ukulele").strings.map(noteName)).toEqual(["G4", "C4", "E4", "A4"]);
		expect(noteHz(69, 432)).toBe(432);
	});

	it("spells the half step down tuning with flats", () => {
		const { strings, flats } = tuning("half-step-down");
		expect(strings.map((midi) => noteName(midi, flats))).toEqual(["E♭2", "A♭2", "D♭3", "G♭3", "B♭3", "E♭4"]);
	});

	it("counts 100 cents to a semitone", () => {
		expect(centsBetween(noteHz(41), noteHz(40))).toBeCloseTo(100, 6);
		expect(centsBetween(880, 440)).toBeCloseTo(1200, 6);
	});
});

describe("pitch detection", () => {
	it("stays within one cent on every string of every tuning", () => {
		for (const { id, strings } of TUNINGS) {
			for (const midi of strings) {
				const hz = noteHz(midi);
				expect(Math.abs(error(pluck(hz, [1, 0.7, 0.5, 0.3, 0.2]), hz, id))).toBeLessThan(1);
			}
		}
	});

	it("reads detuned strings, at 44.1 kHz too", () => {
		for (const offset of [-38, -12, 7, 45]) {
			const hz = noteHz(45) * 2 ** (offset / 1200);
			expect(Math.abs(error(pluck(hz, [1, 0.8, 0.4], 8192, 44100), hz, "standard", 44100))).toBeLessThan(1);
		}
	});

	it("does not jump an octave when the fundamental is weak or missing", () => {
		const hz = noteHz(40);
		expect(Math.abs(error(pluck(hz, [0.05, 1, 0.9, 0.5]), hz))).toBeLessThan(2);
		expect(Math.abs(error(pluck(hz, [0, 1, 0.9, 0.5]), hz))).toBeLessThan(2);
	});

	it("gives no answer for silence and noise", () => {
		expect(detectPitch(new Float32Array(8192), RATE, { minHz: 60, maxHz: 500 })).toBeNull();
		let seed = 1;
		const noise = Float32Array.from({ length: 8192 }, () => {
			seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
			return (seed / 2147483648 - 1) * 0.3;
		});
		expect(detectPitch(noise, RATE, { minHz: 60, maxHz: 500 })).toBeNull();
	});
});

describe("string matching", () => {
	it("picks the nearest string by interval, not by difference in Hz", () => {
		// 95.5 Hz is 13.1 Hz above E2 and 14.5 below A2, but 255 cents from E2 and 245 from A2.
		const match = matchNote(95.5, tuning("standard"));
		expect(noteName(match.midi)).toBe("A2");
		expect(match.cents).toBeCloseTo(-244.7, 0);
	});

	it("holds a chosen string", () => {
		expect(noteName(matchNote(110, tuning("standard"), 440, 0).midi)).toBe("E2");
	});

	it("names any note in chromatic mode", () => {
		const match = matchNote(446.4, tuning("chromatic"));
		expect(noteName(match.midi)).toBe("A4");
		expect(match.cents).toBeCloseTo(25, 1);
	});

	it("words the advice", () => {
		expect(tuningAdvice(4.9).state).toBe("in-tune");
		expect(tuningAdvice(-20).text).toBe("Too low: tighten the string");
		expect(tuningAdvice(250).text).toBe("Too high: loosen the string. It is 2.5 semitones off");
	});

	it("takes the middle value", () => {
		expect(median([5, 1, 900])).toBe(5);
		expect(median([1, 3])).toBe(2);
	});
});
