/**
 * Timing and sound of the metronome. The live click and the saved WAV use the
 * same clock arithmetic and the same click shapes.
 */

export const BPM_MIN = 30;
export const BPM_MAX = 300;

export type ClickKind = "accent" | "beat" | "sub";

export interface Rhythm {
	bpm: number;
	/** Beats per bar. */
	beats: number;
	/** Clicks per beat: 1, 2, 3 or 4. */
	division: number;
	/** A higher first beat. */
	accent: boolean;
}

export const clampBpm = (bpm: number) => Math.min(BPM_MAX, Math.max(BPM_MIN, Math.round(bpm)));

export const clickSeconds = (rhythm: Pick<Rhythm, "bpm" | "division">) => 60 / rhythm.bpm / rhythm.division;

export function clickKind(index: number, rhythm: Pick<Rhythm, "beats" | "division" | "accent">): ClickKind {
	if (index % rhythm.division) return "sub";
	return rhythm.accent && (index / rhythm.division) % rhythm.beats === 0 ? "accent" : "beat";
}

const SOUND: Record<ClickKind, { hz: number; level: number }> = {
	accent: { hz: 1600, level: 1 },
	beat: { hz: 1000, level: 0.8 },
	sub: { hz: 800, level: 0.4 },
};

export const CLICK_LENGTH = 0.05;

/** One click: a short decaying tone with a 1 ms attack, so it starts sharply but without a pop. */
export function clickSamples(kind: ClickKind, rate: number): Float32Array<ArrayBuffer> {
	const { hz, level } = SOUND[kind];
	const samples = new Float32Array(Math.round(CLICK_LENGTH * rate));
	for (let i = 0; i < samples.length; i++) {
		const t = i / rate;
		const fade = Math.min(1, t / 0.001, (CLICK_LENGTH - t) / 0.005);
		samples[i] = level * fade * Math.exp(-t * 70) * Math.sin(2 * Math.PI * hz * t);
	}
	return samples;
}

/**
 * Hands out click times on the audio clock. Each time is counted from the last
 * tempo change and never from the previous click, so rounding cannot build up.
 */
export class ClickClock {
	private origin: number;
	private originIndex = 0;
	private index = 0;

	constructor(
		start: number,
		private rhythm: Rhythm,
	) {
		this.origin = start;
	}

	get nextTime(): number {
		return this.origin + (this.index - this.originIndex) * clickSeconds(this.rhythm);
	}

	/** Clicks that fall before `until`, in order. */
	take(until: number): { time: number; kind: ClickKind; beat: number }[] {
		const clicks: { time: number; kind: ClickKind; beat: number }[] = [];
		while (this.nextTime < until) {
			const beat = Math.floor(this.index / this.rhythm.division) % this.rhythm.beats;
			clicks.push({ time: this.nextTime, kind: clickKind(this.index, this.rhythm), beat });
			this.index++;
		}
		return clicks;
	}

	/** Changes the rhythm from the next click on. A new bar shape starts at beat one. */
	change(rhythm: Rhythm): void {
		const time = this.nextTime;
		if (rhythm.beats !== this.rhythm.beats || rhythm.division !== this.rhythm.division) this.index = 0;
		this.rhythm = rhythm;
		this.origin = time;
		this.originIndex = this.index;
	}
}

/** A tap more than this after the last one starts a new count. */
export const TAP_RESET_MS = 2200;
const TAPS_KEPT = 8;

/** Adds a tap and returns the kept taps with the tempo they show, or null while there is only one. */
export function tapTempo(taps: number[], at: number): { taps: number[]; bpm: number | null } {
	const last = taps[taps.length - 1];
	const kept = last !== undefined && at - last <= TAP_RESET_MS ? [...taps, at].slice(-TAPS_KEPT) : [at];
	if (kept.length < 2) return { taps: kept, bpm: null };
	const beat = (at - kept[0]) / (kept.length - 1);
	return { taps: kept, bpm: clampBpm(60000 / beat) };
}

export function renderClicks(rhythm: Rhythm, seconds: number, rate: number, volume: number): Float32Array {
	const out = new Float32Array(Math.round(seconds * rate));
	const shapes = { accent: clickSamples("accent", rate), beat: clickSamples("beat", rate), sub: clickSamples("sub", rate) };
	for (const { time, kind } of new ClickClock(0, rhythm).take(seconds)) {
		const at = Math.round(time * rate);
		const shape = shapes[kind];
		for (let i = 0; i < shape.length && at + i < out.length; i++) out[at + i] += shape[i] * volume;
	}
	return out;
}
