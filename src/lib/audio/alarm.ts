/** Alarm sounds made with the Web Audio API, so nothing is downloaded. Used by the countdown timer. */

export type AlarmSound = "beep" | "bell" | "digital";

export const ALARM_SOUNDS: { value: AlarmSound; label: string }[] = [
	{ value: "beep", label: "Beep" },
	{ value: "bell", label: "Bell" },
	{ value: "digital", label: "Digital clock" },
];

interface Note {
	/** Seconds from the start of the pattern. */
	at: number;
	length: number;
	hertz: number;
	level: number;
	wave: OscillatorType;
	/** A struck bell fades from the first moment; an electronic beep holds. */
	fades: boolean;
}

/** One round of each sound and how long until it repeats. */
export const PATTERNS: Record<AlarmSound, { every: number; notes: Note[] }> = {
	beep: { every: 1.4, notes: [0, 0.25, 0.5].map((at) => ({ at, length: 0.16, hertz: 880, level: 0.8, wave: "sine", fades: false })) },
	bell: {
		every: 2.2,
		notes: [
			[587, 0.6],
			[1174, 0.3],
			[1762, 0.18],
			[2350, 0.08],
		].map(([hertz, level]) => ({ at: 0, length: 2, hertz, level, wave: "sine", fades: true })),
	},
	digital: { every: 1, notes: [0, 0.12, 0.24, 0.36].map((at) => ({ at, length: 0.07, hertz: 2048, level: 0.35, wave: "square", fades: false })) },
};

/** How many rounds fill the asked time, at least one. */
export const rounds = (sound: AlarmSound, seconds: number) => Math.max(1, Math.floor(seconds / PATTERNS[sound].every));

export class Alarm {
	private ctx: AudioContext | null = null;
	private output: GainNode | null = null;

	/** Call from a click or key press: browsers keep a page silent until then. False when there is no audio. */
	async unlock(): Promise<boolean> {
		try {
			const Audio = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
			if (!Audio) return false;
			this.ctx ??= new Audio();
			// Without a click the promise can stay open for ever, so it is not waited for long.
			if (this.ctx.state !== "running") await Promise.race([this.ctx.resume(), new Promise((done) => setTimeout(done, 300))]);
			return this.ctx.state === "running";
		} catch {
			return false;
		}
	}

	get ready(): boolean {
		return this.ctx?.state === "running";
	}

	/** Plays the sound for about `seconds`, volume 0 to 100. */
	ring(sound: AlarmSound, volume: number, seconds: number): void {
		this.stop();
		const ctx = this.ctx;
		if (!ctx || volume <= 0) return;
		const output = ctx.createGain();
		// Loudness is heard on a curve; squaring makes the middle of the slider sound like the middle.
		output.gain.value = (Math.min(100, volume) / 100) ** 2;
		output.connect(ctx.destination);
		const { every, notes } = PATTERNS[sound];
		const start = ctx.currentTime + 0.03;
		for (let round = 0; round < rounds(sound, seconds); round++) {
			for (const note of notes) {
				const from = start + round * every + note.at;
				const to = from + note.length;
				const tone = ctx.createOscillator();
				const level = ctx.createGain();
				tone.type = note.wave;
				tone.frequency.value = note.hertz;
				level.gain.setValueAtTime(0.0001, from);
				level.gain.exponentialRampToValueAtTime(note.level, from + 0.01);
				if (!note.fades) level.gain.setValueAtTime(note.level, to - 0.02);
				level.gain.exponentialRampToValueAtTime(0.0001, to);
				tone.connect(level).connect(output);
				tone.start(from);
				tone.stop(to + 0.01);
			}
		}
		this.output = output;
	}

	stop(): void {
		this.output?.disconnect();
		this.output = null;
	}

	close(): void {
		this.stop();
		void this.ctx?.close().catch(() => {});
		this.ctx = null;
	}
}
