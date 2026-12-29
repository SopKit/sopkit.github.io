import type { Sound } from "./dsp";
import { NOTE_NAMES } from "./tuner";

export type ToneShape = "sine" | "square" | "triangle" | "sawtooth";

export const TONE_MIN = 1;
export const TONE_MAX = 22000;
/** The browser scales every waveform to the same peak, and band-limited edges pass it a little. This leaves room. */
export const TONE_PEAK = 0.8;

const SLIDER_LOW = 20, SLIDER_HIGH = 20000;

/** The slider moves in equal musical steps: 0 is 20 Hz and 1000 is 20 kHz. */
export const toSlider = (hz: number) => Math.round(Math.min(1, Math.max(0, Math.log(hz / SLIDER_LOW) / Math.log(SLIDER_HIGH / SLIDER_LOW))) * 1000);
export const fromSlider = (position: number) => Number((SLIDER_LOW * (SLIDER_HIGH / SLIDER_LOW) ** (position / 1000)).toPrecision(3));

/** Nearest note with its distance, such as "A4" or "B4, 21 cents higher". */
export function describeTone(hz: number): string {
	if (hz < 16) return "Below the lowest notes, and below hearing";
	const midi = 69 + 12 * Math.log2(hz / 440), near = Math.round(midi), cents = Math.round((midi - near) * 100);
	const note = `${NOTE_NAMES[((near % 12) + 12) % 12]}${Math.floor(near / 12) - 1}`;
	return cents ? `${note}, ${Math.abs(cents)} cents ${cents > 0 ? "higher" : "lower"}` : note;
}

/** Renders with the browser's own oscillator, so the file sounds like the live tone and has no false overtones. */
export async function renderTone({ hz, shape, side, seconds, gain }: { hz: number; shape: ToneShape; side: string; seconds: number; gain: number }): Promise<Sound> {
	const rate = 48000, stereo = side !== "both";
	const context = new OfflineAudioContext(stereo ? 2 : 1, Math.round(seconds * rate), rate);
	const tone = context.createOscillator(), level = context.createGain();
	tone.type = shape;
	tone.frequency.value = hz;
	const edge = Math.min(0.005, seconds / 4), peak = TONE_PEAK * gain;
	level.gain.setValueAtTime(0, 0);
	level.gain.linearRampToValueAtTime(peak, edge);
	level.gain.setValueAtTime(peak, seconds - edge);
	level.gain.linearRampToValueAtTime(0, seconds);
	tone.connect(level);
	if (stereo) {
		const merger = context.createChannelMerger(2);
		level.connect(merger, 0, side === "left" ? 0 : 1);
		merger.connect(context.destination);
	} else level.connect(context.destination);
	tone.start();
	const buffer = await context.startRendering();
	return { rate, channels: Array.from({ length: buffer.numberOfChannels }, (_, index) => buffer.getChannelData(index)) };
}
