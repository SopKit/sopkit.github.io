import { type AacTrack, type MediaInfo, inspectMedia, wrapAdts } from "./containers";
import type { Sound } from "./dsp";

/**
 * Turns a file into samples with the browser's own decoder, at the sample rate of the file, and explains in plain words
 * why a file cannot be read.
 */

/** Decoded sound takes 4 bytes per sample and channel. Above this size a browser tab runs out of memory and crashes. */
export const MAX_DECODED_BYTES = 1.6e9;
/** Above this size only the sound track of a video is read, not the whole file. */
const READ_WHOLE_FILE = 300 * 1024 * 1024;

export function decodedBytes(info: MediaInfo): number | undefined {
	if (!info.seconds || !info.sound) return undefined;
	return info.seconds * (info.sound.rate ?? 48000) * (info.sound.channels ?? 2) * 4;
}

function clock(seconds: number): string {
	const minutes = Math.round(seconds / 60);
	return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

/** Why the browser refused a file, from what the file itself says about its sound. */
export function decodeFailure(name: string, info: MediaInfo): string {
	const { container, sound } = info;
	if (!container) return `${name} is not an audio or video file this page can recognise. Check that it plays in your media player and that the download is complete.`;
	if (sound?.codec.includes("DRM")) return `The sound in ${name} is copy-protected (DRM), so no page can read it.`;
	const other = "Try another browser, or save the file as MP4 (AAC), M4A, MP3, WAV or FLAC in the program that made it.";
	if (sound && !["AAC", "MP3", "Opus", "Vorbis", "FLAC", "PCM"].includes(sound.codec)) {
		return `The sound in ${name} is ${sound.codec}, which this browser cannot decode. ${other}`;
	}
	if (sound && container !== "AIFF") return `This browser could not decode the ${sound.codec} sound in ${name} (${container}). The file may be damaged or cut short. If it plays elsewhere: ${other.charAt(0).toLowerCase()}${other.slice(1)}`;
	return `${name} is ${/^[AEIFM]/.test(container) && !container.startsWith("MPEG") ? "an" : "a"} ${container} file, a type this browser cannot open. ${other}`;
}

/** Throws a clear error for empty files and for videos without sound. */
export async function inspectSound(file: File): Promise<MediaInfo> {
	if (!file.size) throw new Error(`${file.name} is empty (0 bytes).`);
	let info: MediaInfo;
	try {
		info = await inspectMedia(file);
	} catch (error) {
		if (error instanceof DOMException) throw new Error(`${file.name} could not be read from your device. It may have been moved or changed since you chose it.`);
		info = { hasVideo: false, tracksKnown: false };
	}
	if (info.tracksKnown && !info.sound) throw new Error(`${file.name} has no sound track, so there is no sound to work with.`);
	return info;
}

function openContext(rate?: number): AudioContext {
	const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
	if (!Context) throw new Error("This browser does not support Web Audio. Update it, or use a current version of Chrome, Edge, Firefox or Safari.");
	try {
		return new Context(rate && rate >= 3000 && rate <= 384000 ? { sampleRate: rate } : undefined);
	} catch {
		return new Context();
	}
}

/** Stops before a stretched sound outgrows the memory of the tab. `factor` is the new length divided by the old one. */
export function checkStretchFits(sound: Sound, factor: number) {
	const [first] = sound.channels;
	if (first.length * sound.channels.length * 4 * factor <= MAX_DECODED_BYTES) return;
	throw new Error(`This change needs more memory than a browser tab has, because the sound is ${clock(first.length / sound.rate)} long. Split the file or choose a smaller change.`);
}

async function decodeBytes(bytes: ArrayBuffer, rate?: number): Promise<Sound> {
	const context = openContext(rate);
	try {
		const audio = await context.decodeAudioData(bytes);
		return { rate: audio.sampleRate, channels: Array.from({ length: audio.numberOfChannels }, (_, index) => audio.getChannelData(index)) };
	} finally {
		await context.close();
	}
}

/**
 * Decodes AAC frames `from`..`to` without a container. Three extra frames before the range let the decoder settle, and
 * are thrown away again.
 */
export async function decodeAacFrames(track: AacTrack, frames: Uint8Array[], from: number, to: number): Promise<Sound> {
	const lead = Math.min(3, from);
	const { rate, channels } = await decodeBytes(wrapAdts(frames.slice(from - lead, to), track.config).buffer, track.config.outputRate);
	const length = Math.round(((to - from) * track.frameLength * rate) / track.config.outputRate);
	return { rate, channels: channels.map((channel) => channel.subarray(Math.max(0, channel.length - length))) };
}

/** Chromium drops part of every AAC packet in Matroska files, which makes the sound about 1% short and rough. */
export const readsBetterAsAac = (file: File, info: MediaInfo) => Boolean(info.aac && (info.container === "MKV" || info.container === "WebM" || file.size > READ_WHOLE_FILE));

/** Decodes a whole file. `rate` asks for another sample rate; the browser then converts while it decodes. */
export async function openSound(file: File, options: { rate?: number; info?: MediaInfo; signal?: AbortSignal } = {}): Promise<Sound & { info: MediaInfo }> {
	const { signal } = options;
	const info = options.info ?? (await inspectSound(file));
	const size = (decodedBytes(info) ?? 0) * (options.rate && info.sound?.rate ? options.rate / info.sound.rate : 1);
	if (size > MAX_DECODED_BYTES && info.seconds) {
		const limit = (MAX_DECODED_BYTES / size) * info.seconds;
		throw new Error(`${file.name} is ${clock(info.seconds)} long. This tool keeps the whole decoded sound in memory, and ${options.rate ? "at this sample rate" : "for this file"} the limit is about ${clock(limit)}. Split the file first.`);
	}
	const rate = options.rate ?? info.sound?.rate;
	const decodeTrack = async (track: AacTrack) => {
		const frames = await track.readFrames(signal);
		signal?.throwIfAborted();
		const sound = await decodeBytes(wrapAdts(frames, track.config).buffer, rate);
		const skip = Math.round((track.delay * sound.rate) / track.config.outputRate);
		return { rate: sound.rate, channels: skip ? sound.channels.map((channel) => channel.subarray(skip)) : sound.channels };
	};
	let sound: Sound | undefined;
	if (info.aac && readsBetterAsAac(file, info)) sound = await decodeTrack(info.aac).catch(() => undefined);
	signal?.throwIfAborted();
	if (!sound) {
		let bytes: ArrayBuffer;
		try {
			bytes = await file.arrayBuffer();
		} catch {
			throw new Error(`${file.name} is too large for this browser to open in one piece. Browsers stop at about 2 GB.`);
		}
		try {
			sound = await decodeBytes(bytes, rate);
		} catch {
			signal?.throwIfAborted();
			if (info.aac) sound = await decodeTrack(info.aac).catch(() => undefined);
		}
	}
	signal?.throwIfAborted();
	if (!sound) throw new Error(decodeFailure(file.name, info));
	if (!sound.channels[0]?.length) throw new Error(`${file.name} holds no sound: the track is empty.`);
	return { ...sound, info };
}
