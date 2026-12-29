/**
 * Level maths for the microphone test. Samples are floats where 1.0 is digital
 * full scale, so 0 dBFS is the loudest value the converter can represent.
 * RMS is the plain root mean square: a full-scale sine reads -3.01 dBFS.
 */

/** A sample at or above this magnitude counts as touching full scale. */
export const CLIP_LEVEL = 0.99;
/** This many touching samples in a row are a flattened top, not one lucky peak. */
export const CLIP_RUN = 3;
/** Peaks below this are treated as no sound at all. */
export const SILENT_BELOW_DB = -60;
/** Peaks below this are too faint for a call. */
export const QUIET_BELOW_DB = -30;
/** Lowest value drawn on the meter. */
export const METER_FLOOR_DB = -60;

export interface BlockLevel {
	peak: number;
	rms: number;
	clipped: boolean;
}

export function measureBlock(samples: ArrayLike<number>): BlockLevel {
	let peak = 0;
	let sumSquares = 0;
	let run = 0;
	let clipped = false;
	for (let i = 0; i < samples.length; i++) {
		const magnitude = Math.abs(samples[i]);
		if (magnitude > peak) peak = magnitude;
		sumSquares += magnitude * magnitude;
		run = magnitude >= CLIP_LEVEL ? run + 1 : 0;
		if (run >= CLIP_RUN) clipped = true;
	}
	// Resampling can overshoot full scale slightly; the converter itself cannot go past it.
	return { peak: Math.min(1, peak), rms: samples.length ? Math.sqrt(sumSquares / samples.length) : 0, clipped };
}

export function toDbfs(linear: number): number {
	return linear > 0 ? 20 * Math.log10(linear) : Number.NEGATIVE_INFINITY;
}

/** "−12.3 dBFS", or "no signal" when every sample was zero. */
export function formatDbfs(db: number): string {
	if (!Number.isFinite(db)) return "no signal";
	const rounded = Math.round(db * 10) / 10;
	return `${rounded < 0 ? "−" : ""}${Math.abs(rounded).toFixed(1)} dBFS`;
}

/** Position on a meter that runs from METER_FLOOR_DB (0) to 0 dBFS (1). */
export function meterFraction(db: number): number {
	if (!Number.isFinite(db)) return 0;
	return Math.min(1, Math.max(0, 1 - db / METER_FLOOR_DB));
}

export interface WindowSummary {
	/** Highest peak in the window, linear. */
	peak: number;
	clipped: boolean;
	/** How much time the window covers so far, in milliseconds. */
	spanMs: number;
}

/** Remembers the last few seconds, so the verdict does not flicker between words. */
export class LevelWindow {
	private entries: { at: number; peak: number; clipped: boolean }[] = [];

	constructor(private readonly lengthMs = 3000) {}

	push(at: number, level: Pick<BlockLevel, "peak" | "clipped">): void {
		this.entries.push({ at, peak: level.peak, clipped: level.clipped });
		while (this.entries.length > 0 && at - this.entries[0].at > this.lengthMs) this.entries.shift();
	}

	clear(): void {
		this.entries = [];
	}

	summary(): WindowSummary {
		let peak = 0;
		let clipped = false;
		for (const entry of this.entries) {
			if (entry.peak > peak) peak = entry.peak;
			if (entry.clipped) clipped = true;
		}
		const spanMs = this.entries.length > 1 ? this.entries[this.entries.length - 1].at - this.entries[0].at : 0;
		return { peak, clipped, spanMs };
	}
}

/** Index of the dead side of a stereo input whose other side is clearly active, else null. */
export function silentChannel(channelsDb: number[]): 0 | 1 | null {
	if (channelsDb.length !== 2) return null;
	const [left, right] = channelsDb;
	if (left < SILENT_BELOW_DB && right >= QUIET_BELOW_DB) return 0;
	if (right < SILENT_BELOW_DB && left >= QUIET_BELOW_DB) return 1;
	return null;
}

export type VerdictId = "clipping" | "hearing" | "quiet" | "silent";

export interface MicVerdict {
	id: VerdictId;
	title: string;
	detail: string;
}

/** Turns measured levels into one plain statement. Clipping wins, then loudness. */
export function micVerdict(level: { peak: number; clipped: boolean }): MicVerdict {
	const db = toDbfs(level.peak);
	if (level.clipped) {
		return {
			id: "clipping",
			title: "Clipping: too loud",
			detail: "The signal hits the digital maximum, so loud sounds are distorted. Lower the input volume or move back from the microphone.",
		};
	}
	if (level.peak === 0) {
		return {
			id: "silent",
			title: "No signal at all",
			detail: "Every sample is zero. If you are speaking, the microphone is muted by a switch, a key or the system, or a different input is selected.",
		};
	}
	if (db < SILENT_BELOW_DB) {
		return {
			id: "silent",
			title: "Silent",
			detail: "The microphone is connected but picks up next to nothing. Speak now; if this does not change, check the mute switch and pick another input.",
		};
	}
	if (db < QUIET_BELOW_DB) {
		return {
			id: "quiet",
			title: "Very quiet",
			detail: "Some sound arrives, but people would struggle to hear you. If you are speaking, move closer or raise the input volume.",
		};
	}
	return {
		id: "hearing",
		title: "Hearing you",
		detail:
			db > -3
				? "Loud and clear, but close to the limit. A shout may clip."
				: db < -20
					? "The signal is clear, on the low side. Fine for a call; raise the input a little for recording."
					: "Good level for calls and recording.",
	};
}
