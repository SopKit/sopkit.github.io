/** Numbers behind the speaker test: levels, sweeps, panning and the channel diagnosis. */

export const MIN_HZ = 20;
export const MAX_HZ = 20000;

export const TONE_PRESETS = [50, 100, 250, 440, 1000, 3000, 8000, 10000, 12000, 15000, 17000] as const;

/** Level slider in dBFS peak. The top is well under full scale on purpose. */
export const LEVEL_MIN_DB = -50;
export const LEVEL_MAX_DB = -10;
export const LEVEL_DEFAULT_DB = -26;

export function clampLevelDb(db: number): number {
	if (!Number.isFinite(db)) return LEVEL_DEFAULT_DB;
	return Math.min(LEVEL_MAX_DB, Math.max(LEVEL_MIN_DB, db));
}

export function dbToGain(db: number): number {
	return 10 ** (db / 20);
}

/** Highest tone worth asking for: a little below half the sample rate, and never above 20 kHz. */
export function highestTone(sampleRate: number): number {
	return Math.min(MAX_HZ, Math.floor((sampleRate * 0.46) / 100) * 100);
}

/** Frequency of an exponential sweep: every octave takes the same time. */
export function sweepFrequencyAt(seconds: number, from: number, to: number, length: number): number {
	const position = Math.min(1, Math.max(0, seconds / length));
	return from * (to / from) ** position;
}

/** Equal-power panning. -1 is left only, 0 is centre, 1 is right only. */
export function panGains(pan: number): { left: number; right: number } {
	const position = Math.min(1, Math.max(-1, pan));
	// The ends are exact so that the far side is truly silent, not merely very quiet.
	if (position === -1) return { left: 1, right: 0 };
	if (position === 1) return { left: 0, right: 1 };
	const angle = ((position + 1) * Math.PI) / 4;
	return { left: Math.cos(angle), right: Math.sin(angle) };
}

/** Pan position for one pass from left to right and back again. */
export function panSweepAt(seconds: number, length: number): number {
	const position = Math.min(1, Math.max(0, seconds / length));
	return 1 - Math.abs(position * 2 - 1) * 2;
}

export function formatHz(hz: number): string {
	if (hz < 1000) return `${Math.round(hz)} Hz`;
	const khz = hz / 1000;
	return `${Number.isInteger(khz) ? khz : khz.toFixed(khz < 10 ? 2 : 1)} kHz`;
}

export type FrequencyInput = { ok: true; hz: number } | { ok: false; error: string };

export function parseFrequency(text: string, max = MAX_HZ): FrequencyInput {
	const trimmed = text.trim();
	if (!trimmed) return { ok: false, error: "Type a frequency in Hz, for example 440." };
	const hz = Number(trimmed);
	if (!Number.isFinite(hz)) return { ok: false, error: "Use digits only, for example 440." };
	if (hz < MIN_HZ || hz > max) return { ok: false, error: `Choose a frequency from ${MIN_HZ} to ${max} Hz.` };
	return { ok: true, hz };
}

export type Heard = "left" | "right" | "both" | "none";

export interface ChannelDiagnosis {
	id: "ok" | "swapped" | "mono" | "left-dead" | "right-dead" | "no-sound" | "one-sided" | "leak" | "swapped-dead";
	ok: boolean;
	title: string;
	advice: string;
}

/** What the two answers mean: where the Left button was heard, and where the Right button was heard. */
export function diagnoseChannels(leftPlayed: Heard, rightPlayed: Heard): ChannelDiagnosis {
	if (leftPlayed === "left" && rightPlayed === "right") {
		return { id: "ok", ok: true, title: "Both channels are correct", advice: "Left and right reach the right side and stay separate. Try the phase check next." };
	}
	if (leftPlayed === "right" && rightPlayed === "left") {
		return {
			id: "swapped",
			ok: false,
			title: "Left and right are swapped",
			advice: "Headphones: check that they are not on backwards. Speakers: swap the two plugs or leads at the amplifier, then test again.",
		};
	}
	if (leftPlayed === "none" && rightPlayed === "none") {
		return {
			id: "no-sound",
			ok: false,
			title: "No sound from either side",
			advice: "Check the system volume, the mute key and the selected output device. If the bars above move while you hear nothing, the page is sending sound and the fault comes later in the chain.",
		};
	}
	if (leftPlayed === "both" && rightPlayed === "both") {
		return {
			id: "mono",
			ok: false,
			title: "The two channels are mixed to mono",
			advice: "Turn off the Mono audio setting in the accessibility options of your system. A single Bluetooth speaker, and a Bluetooth headset during a call, also plays mono.",
		};
	}
	if ((leftPlayed === "none" && rightPlayed === "left") || (leftPlayed === "right" && rightPlayed === "none")) {
		return {
			id: "swapped-dead",
			ok: false,
			title: "The sides are swapped and one channel is silent",
			advice: "Check that the headphones are not on backwards, then push the plug fully in. A plug that is halfway in often gives this result.",
		};
	}
	if (leftPlayed === "none" || rightPlayed === "none") {
		const side = leftPlayed === "none" ? "left" : "right";
		return {
			id: side === "left" ? "left-dead" : "right-dead",
			ok: false,
			title: `The ${side} channel is silent`,
			advice: `Check the left and right balance in the sound settings and push the plug fully in. Then try other headphones: if the ${side} side is still silent, the fault is in the socket or the computer, not the headphones.`,
		};
	}
	if (leftPlayed === rightPlayed) {
		return {
			id: "one-sided",
			ok: false,
			title: `Everything comes from the ${leftPlayed} side`,
			advice: `Both channels play, but only the ${leftPlayed} speaker works. Mono output with one dead side sounds like this. Try another cable or another pair of headphones.`,
		};
	}
	return {
		id: "leak",
		ok: false,
		title: "One channel leaks into the other",
		advice: "Turn off spatial sound, virtual surround and Mono audio, then test again. With open speakers, sit in the middle and listen at a low volume: some mixing in the room is normal.",
	};
}
