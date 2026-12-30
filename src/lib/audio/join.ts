import { type Sound, changeRate } from "./dsp";

export interface JoinPart {
	name: string;
	/** Where the part starts in the result, in seconds. */
	start: number;
	seconds: number;
}

/**
 * Puts sounds one after another at the highest sample rate among them. `gap` adds silence between them and `crossfade`
 * overlaps them; only one of the two can apply. A crossfade keeps the power steady, so music does not dip in the middle.
 */
export async function joinSounds(sounds: (Sound & { name: string })[], { gap = 0, crossfade = 0 }: { gap?: number; crossfade?: number }, signal?: AbortSignal): Promise<Sound & { parts: JoinPart[] }> {
	if (gap && crossfade) throw new Error("Use a gap or a crossfade, not both.");
	const rate = Math.max(...sounds.map((sound) => sound.rate));
	const count = Math.max(...sounds.map((sound) => sound.channels.length));
	const ready: Sound[] = [];
	for (const sound of sounds) ready.push(await changeRate(sound, rate, signal));
	const shortest = Math.min(...ready.map((sound) => sound.channels[0].length));
	const fade = Math.round(crossfade * rate);
	if (fade * 2 > shortest) throw new Error(`The crossfade is longer than half of the shortest file (${(shortest / rate).toFixed(2)} s). Use ${Math.floor((shortest / rate / 2) * 10) / 10} s or less.`);
	const starts: number[] = [];
	let length = 0;
	ready.forEach((sound, index) => {
		starts.push(index ? length + Math.round(gap * rate) - fade : 0);
		length = starts[index] + sound.channels[0].length;
	});
	const channels = Array.from({ length: count }, () => new Float32Array(length));
	ready.forEach((sound, index) => {
		const from = starts[index], size = sound.channels[0].length;
		const fadeIn = index ? fade : 0, fadeOut = index < ready.length - 1 ? fade : 0;
		channels.forEach((output, channel) => {
			// A mono file goes to left and right. Extra surround channels stay silent.
			const source = sound.channels[channel] ?? (sound.channels.length === 1 && channel < 2 ? sound.channels[0] : undefined);
			if (!source) return;
			for (let sample = 0; sample < fadeIn; sample++) output[from + sample] += source[sample] * Math.sin(((sample + 0.5) / fadeIn) * (Math.PI / 2));
			output.set(source.subarray(fadeIn, size - fadeOut), from + fadeIn);
			for (let sample = size - fadeOut; sample < size; sample++) output[from + sample] += source[sample] * Math.sin(((size - sample - 0.5) / fadeOut) * (Math.PI / 2));
		});
	});
	return { rate, channels, parts: sounds.map((sound, index) => ({ name: sound.name, start: starts[index] / rate, seconds: ready[index].channels[0].length / rate })) };
}
