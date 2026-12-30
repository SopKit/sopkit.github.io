import type { Progress, Sound } from "@/lib/audio/dsp";

export const SAVE_AS = [["mp3", "MP3, 192 kbps"], ["wav", "WAV, 16-bit, no loss"]] as const;

/** Turns samples into the chosen file, with a line that says what is in it. The samples are used up: `sound` is empty afterwards. */
export async function soundFile(sound: Sound, format: string, name: string, signal?: AbortSignal, onProgress?: Progress): Promise<{ blob: Blob; name: string; text: string }> {
	const { editSound } = await import("@/lib/audio/edit");
	const { blob, rate, channels, seconds } = await editSound("as-it-is", sound, {}, { format: format === "mp3" ? "mp3" : "wav" }, signal, onProgress);
	return { blob, name: `${name}.${format}`, text: `${seconds.toFixed(2)} s, ${rate.toLocaleString("en-US")} Hz, ${channels === 1 ? "mono" : channels === 2 ? "stereo" : `${channels} channels`}` };
}
