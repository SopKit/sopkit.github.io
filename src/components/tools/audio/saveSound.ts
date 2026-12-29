import { type Sound, changeRate, soundSeconds, toStereo } from "@/lib/audio/dsp";
import { encodeWavPcm16 } from "@/lib/audio/joiner-utils";

export const SAVE_AS = [["mp3", "MP3, 192 kbps"], ["wav", "WAV, 16-bit, no loss"]] as const;

/** Turns samples into the chosen file, with a line that says what is in it. */
export async function soundFile(sound: Sound, format: string, name: string, signal?: AbortSignal): Promise<{ blob: Blob; name: string; text: string }> {
	let ready = sound, blob: Blob;
	if (format === "mp3") {
		const { encodeSound, mp3Rate } = await import("@/lib/audio/mp3");
		ready = await changeRate(toStereo(sound), mp3Rate(sound.rate), signal);
		blob = await encodeSound(ready, 192, signal);
	} else blob = encodeWavPcm16(sound.channels, sound.rate);
	const count = ready.channels.length;
	return { blob, name: `${name}.${format}`, text: `${soundSeconds(ready).toFixed(2)} s, ${ready.rate.toLocaleString("en-US")} Hz, ${count === 1 ? "mono" : count === 2 ? "stereo" : `${count} channels`}` };
}
