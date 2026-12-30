import {
	type Progress,
	type Sound,
	applyFades,
	changeChannels,
	changePitch,
	changeRate,
	changeTempo,
	correlation,
	cutPauses,
	findPauses,
	keepBelowFullScale,
	mp3Rate,
	noiseGate,
	numberInRange,
	peakLevel,
	quietLevel,
	resampleAll,
	soundSeconds,
	toMono,
	toStereo,
	trimSound,
} from "./dsp";
import { integratedLoudness } from "./loudness";
import { type WavDepth, writeWav } from "./wav";

/**
 * What each audio tool does to a sound, without the fields and the file handling. sound-worker.js runs these away from
 * the page; edit.ts starts it.
 */

/** What the visitor entered, under the field names in sound-tools.js and visual.js. */
export type Values = Record<string, unknown>;
export type Edited = { sound: Sound; notes: string[] };
export type Edit = (sound: Sound, values: Values, onProgress?: Progress) => Edited | Promise<Edited>;

/** Background noise in a pause is quieter than this (dBFS). Above it there is no threshold worth suggesting. */
const LOUD_PAUSE = -20;
export const SOUND_KINDS = { "Music or mixed sound": "music", "Speech only": "speech" } as const;
export const LEVELS = ["Turn down until it is clean", "Allow distortion"] as const;

const kindOf = (value: unknown) => SOUND_KINDS[value as keyof typeof SOUND_KINDS];
const secondsIn = (value: unknown, label: string) => numberInRange(value || 0, label, 0, 86400, "seconds");
const db = (value: number) => (value > 0 ? `${(20 * Math.log10(value)).toFixed(2)} dBFS` : "−∞ dBFS");
const signed = (value: number, digits?: number) => (value > 0 ? "+" : "") + (digits === undefined ? value : value.toFixed(digits));

function louder({ rate, channels }: Sound, factor: number): Sound {
	return {
		rate,
		channels: channels.map((channel) => {
			const output = new Float32Array(channel.length);
			for (let index = 0; index < channel.length; index++) output[index] = channel[index] * factor;
			return output;
		}),
	};
}

function countAbove(channels: Float32Array[], level: number): number {
	let count = 0;
	for (const channel of channels) for (let index = 0; index < channel.length; index++) if (channel[index] > level || channel[index] < -level) count++;
	return count;
}

export const edits = {
	/** Saves the sound as it is. */
	"as-it-is": (sound) => ({ sound, notes: [] }),

	"extract-audio": (sound, values) => ({
		sound: applyFades(trimSound(sound, secondsIn(values.start, "Start"), secondsIn(values.end, "End")), secondsIn(values.fadeIn, "Fade in"), secondsIn(values.fadeOut, "Fade out")),
		notes: [],
	}),

	"audio-converter": async (sound, values, onProgress) => {
		const rate = Number.parseInt(String(values.sampleRate), 10);
		// The browser filters and converts while it decodes. This only acts when it could not use the rate.
		const ready = rate ? await changeRate(sound, rate, undefined, onProgress) : sound;
		if (values.layout === "Mono") return { sound: toMono(ready), notes: [] };
		if (values.layout !== "Stereo") return { sound: ready, notes: [] };
		return { sound: ready.channels.length === 1 ? { ...ready, channels: [ready.channels[0], ready.channels[0]] } : toStereo(ready), notes: [] };
	},

	"audio-tempo": async (sound, values, onProgress) => {
		const speed = numberInRange(values.speed, "Speed", 0.25, 4), before = soundSeconds(sound);
		return { sound: await changeTempo(sound, speed, kindOf(values.kind), undefined, onProgress), notes: [`Was ${before.toFixed(2)} s. Speed ${speed}, pitch unchanged.`] };
	},

	"audio-pitch": async (sound, values, onProgress) => {
		const semitones = numberInRange(values.semitones, "Shift", -24, 24, "semitones");
		return {
			sound: await changePitch(sound, semitones, kindOf(values.kind), undefined, onProgress),
			notes: [`${signed(semitones)} semitones: every frequency × ${(2 ** (semitones / 12)).toFixed(4)}. Length unchanged.`],
		};
	},

	"audio-speed": async (sound, values, onProgress) => {
		const speed = numberInRange(values.speed, "Speed multiplier", 0.25, 4), before = soundSeconds(sound);
		const channels = await resampleAll(sound.channels, Math.max(1, Math.round(sound.channels[0].length / speed)), undefined, onProgress);
		return { sound: keepBelowFullScale({ rate: sound.rate, channels }), notes: [`Was ${before.toFixed(2)} s. The pitch moved by ${signed(12 * Math.log2(speed), 2)} semitones.`] };
	},

	"audio-fade": (sound, values) => {
		const up = secondsIn(values.fadeIn, "Fade in"), down = secondsIn(values.fadeOut, "Fade out");
		const time = soundSeconds(sound);
		if (!up && !down) throw new Error("Both fades are 0, so nothing would change. Enter a length for at least one.");
		const notes = [`Fade in ${up} s, fade out ${down} s.`];
		if (up + down > time) notes.push(`The two fades overlap in this ${time.toFixed(2)} s sound, so it never reaches full volume.`);
		return { sound: applyFades(sound, up, down), notes };
	},

	"audio-noise-gate": (sound, values) => {
		const threshold = numberInRange(values.threshold, "Open threshold", -100, 0, "dBFS");
		const { closedShare, ...output } = noiseGate(sound, {
			threshold,
			reduction: numberInRange(values.reduction, "Closed reduction", 0, 100, "dB"),
			attack: numberInRange(values.attack, "Attack", 0.1, 1000, "ms"),
			release: numberInRange(values.release, "Release", 0.1, 2000, "ms"),
		});
		if (closedShare > 0.995) return { sound: output, notes: [`The gate never opened: the whole sound is under ${threshold} dBFS. Lower the threshold.`] };
		if (closedShare >= 0.005) return { sound: output, notes: [`Gate closed for ${(closedShare * 100).toFixed(0)}% of the time.`] };
		const hint = quietLevel(sound);
		return {
			sound: output,
			notes: [
				`The gate never closed: nothing stayed under ${threshold} dBFS. ${hint > LOUD_PAUSE
					? `Even the quietest parts reach about ${hint.toFixed(0)} dBFS, so this sound has no pauses to turn down.`
					: `The quietest parts reach about ${hint.toFixed(0)} dBFS, so try ${Math.round(hint) + 4}.`}`,
			],
		};
	},

	"remove-silence": (sound, values) => {
		const threshold = numberInRange(values.threshold, "Silence threshold", -90, 0, "dBFS");
		const minimum = numberInRange(values.minimum, "Shortest pause to cut", 0.02, 86400, "seconds");
		const keep = secondsIn(values.keep, "Pause to leave at each cut");
		if (keep >= minimum) throw new Error("The pause to leave must be shorter than the shortest pause to cut, or nothing would be removed.");
		const pauses = findPauses(sound, threshold, minimum), before = soundSeconds(sound);
		if (!pauses.length) {
			const hint = quietLevel(sound);
			throw new Error(`No pause of ${minimum} s or longer stays under ${threshold} dBFS. ${hint > LOUD_PAUSE
				? `Even the quietest parts of this file reach about ${hint.toFixed(0)} dBFS, so it seems to have no pauses.`
				: `The quietest parts of this file reach about ${hint.toFixed(0)} dBFS. Try a threshold of ${Math.round(hint) + 4}, or enter a shorter pause.`}`);
		}
		if (pauses.length === 1 && pauses[0].start === 0 && pauses[0].end === sound.channels[0].length) {
			throw new Error(`The whole file is under ${threshold} dBFS, so everything would be cut. Lower the threshold, for example to ${Math.max(-90, threshold - 15)}.`);
		}
		const output = cutPauses(sound, pauses, keep), after = soundSeconds(output);
		return { sound: output, notes: [`${pauses.length} ${pauses.length === 1 ? "pause" : "pauses"} shortened, ${(before - after).toFixed(2)} s removed. Was ${before.toFixed(2)} s.`] };
	},

	"stereo-to-mono": (sound, values) => {
		const { channels } = sound, count = channels.length;
		const alike = count === 2 ? correlation(channels[0], channels[1]) : undefined;
		const notes = [`Source: ${count === 1 ? "mono" : count === 2 ? "stereo" : `${count} channels`}.`];
		if (count === 2 && alike === undefined) notes.push("One side of this file is silent. Use Left channel only or Right channel only to keep full volume.");
		else if (alike !== undefined && alike > 0.9999) notes.push("Left and right are the same, so this file was mono in two channels.");
		else if (alike !== undefined && alike < -0.3 && values.mode === "Mix to mono") notes.push("Left and right are close to opposite, so they cancel in the mix. Compare with Left channel only.");
		return { sound: changeChannels(sound, String(values.mode)), notes };
	},

	"audio-volume": (sound, values) => {
		const wanted = numberInRange(values.gain, "Change", -60, 40, "dB");
		const peak = peakLevel(sound.channels), room = peak ? -20 * Math.log10(peak) : Number.POSITIVE_INFINITY;
		const gain = values.limit === LEVELS[1] ? wanted : Math.min(wanted, Math.max(room, 0));
		const factor = 10 ** (gain / 20);
		const output = louder(sound, factor), cut = countAbove(output.channels, 1);
		const notes = [`Changed by ${signed(gain, 1)} dB. The loudest point went from ${db(peak)} to ${db(Math.min(1, peak * factor))}.`];
		if (gain < wanted) {
			notes.push(gain < 0.05 ? "This file already uses the full range, so it cannot get louder without distortion. Allow distortion if you want it anyway."
				: `You asked for +${wanted} dB. More than +${gain.toFixed(1)} dB would distort the loudest parts.`);
		}
		if (cut) notes.push(`${((cut / output.channels.length / output.channels[0].length) * 100).toFixed(1)}% of the sound is cut off at the top, which you hear as distortion.`);
		return { sound: output, notes };
	},

	"reverse-audio": (sound) => ({ sound: { rate: sound.rate, channels: sound.channels.map((channel) => channel.slice().reverse()) }, notes: [] }),

	"normalize-audio": (sound, values) => {
		const target = numberInRange(values.target, "Target", -60, 0);
		const peak = peakLevel(sound.channels);
		if (!peak) throw new Error("This file is silent, so there is nothing to make louder.");
		let gain = target - 20 * Math.log10(peak);
		const notes: string[] = [];
		const loudness = integratedLoudness(sound);
		if (String(values.method).startsWith("Loudness")) {
			if (loudness === undefined) throw new Error("This sound is too short or too quiet to measure its loudness. Choose Peak.");
			// Peaks stay 1 dB under full scale, so that a later MP3 or AAC conversion does not clip.
			const room = -1 - 20 * Math.log10(peak);
			gain = target - loudness;
			if (gain > room && gain > 0) {
				gain = Math.max(0, room);
				notes.push(`The target needs +${(target - loudness).toFixed(1)} dB, but the peaks leave room for only +${gain.toFixed(1)} dB. The result has ${(loudness + gain).toFixed(1)} LUFS and no distortion.`);
			}
		}
		const factor = 10 ** (gain / 20);
		notes.unshift(`Changed by ${signed(gain, 1)} dB.`, `Loudest point: ${db(peak)} before, ${db(peak * factor)} after.`,
			...(loudness === undefined ? [] : [`Loudness: ${loudness.toFixed(1)} LUFS before, ${(loudness + gain).toFixed(1)} LUFS after.`]));
		return { sound: louder(sound, factor), notes };
	},
} satisfies Record<string, Edit>;

export type EditName = keyof typeof edits;

/** `wav` is a finished file. For `mp3` the sound comes back, ready for the encoder, which has workers of its own. */
export type SaveAs = { format: "wav"; depth?: WavDepth } | { format: "mp3" };
export type Outcome = { notes: string[]; rate: number; channels: number; length: number; blob?: Blob; sound?: Sound };

export async function performEdit(name: EditName, sound: Sound, values: Values, save: SaveAs, onProgress?: Progress): Promise<Outcome> {
	const edit: Edit = edits[name];
	const { sound: edited, notes } = await edit(sound, values, onProgress);
	const output = save.format === "mp3" ? await changeRate(toStereo(edited), mp3Rate(edited.rate)) : edited;
	const about = { notes, rate: output.rate, channels: output.channels.length, length: output.channels[0].length };
	return save.format === "mp3" ? { ...about, sound: output } : { ...about, blob: writeWav(output, save.depth) };
}
