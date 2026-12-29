/**
 * Records a part of a video again with another size, bit rate or container.
 *
 * The browser can only do this at playing speed, and playback is not steady: it
 * starts late, stalls on slow devices and is held back in hidden tabs. So the
 * recording follows the position of the video and never a timer. It runs only
 * while the picture moves, and ends only when the end has been reached.
 */

import type { Sound } from "@/lib/audio/dsp";
import { seekVideo } from "@/lib/gif/video-source";
import { isChromiumRecorder, recorderTypes } from "./formats";

/** A part of the picture, in pixels of the video. */
export interface Box {
	x: number;
	y: number;
	width: number;
	height: number;
}

interface RecordingOptions {
	fps: number;
	kbps: number;
	/** "WebM", "MP4", or anything else for the first one that works. */
	container: string;
	sound: boolean;
	signal?: AbortSignal;
	/** Called with the finished share, from 0 to 1. */
	onProgress?: (share: number) => void;
}

export interface ReencodeOptions extends RecordingOptions {
	start: number;
	/** 0 stands for the end of the file. */
	end: number;
	maxWidth: number;
	maxHeight: number;
	crop?: Box;
	/** Clockwise, in degrees. */
	angle?: number;
	flipX?: boolean;
	flipY?: boolean;
	/** 2 plays twice as fast. The pitch of the sound stays. */
	speed?: number;
	/** Draws on top of the finished picture. `time` is the position in the source, in seconds. */
	overlay?: (context: CanvasRenderingContext2D, width: number, height: number, time: number) => void;
	/** Sound to use instead of that of the video, starting together with the picture. */
	soundtrack?: Sound & { loop?: boolean };
}

export interface Recording {
	blob: Blob;
	width: number;
	height: number;
	seconds: number;
}

/** Sample rate of recorded sound. Opus works at this rate inside, so nothing is converted twice. */
export const RECORDING_RATE = 48000;

const STALL_MS = 150;
const GIVE_UP_MS = 20000;
/** Time for the encoders to start before the first picture. */
const WARM_UP_MS = 300;
/** Chromium's MP4 writer places the sound about this much too early. Measured with a test video, see `record`. */
const MP4_SOUND_DELAY_S = 0.1;

/** Fits the picture into the limits. Codecs need even numbers, and a small video is not enlarged. */
export function fitSize(width: number, height: number, maxWidth: number, maxHeight: number): { width: number; height: number } {
	const scale = Math.min(1, maxWidth / width, maxHeight / height);
	const even = (value: number) => Math.max(2, Math.round((value * scale) / 2) * 2);
	return { width: even(width), height: even(height) };
}

/** The part to record, or an error that says what to change. */
export function checkRange(start: number, end: number, duration: number): { start: number; end: number } {
	const stop = Math.min(end || duration, duration);
	if (!(start >= 0) || !(end >= 0)) throw new Error("Enter the start and end in seconds.");
	if (start >= duration) throw new Error(`The video is ${duration.toFixed(1)} seconds long, so the start has to be earlier.`);
	if (stop <= start) throw new Error("The end time should be later than the start time.");
	return { start, end: stop };
}

/** Bit rate for a copy that looks like the original: that of the file itself, within limits. */
export function originalKbps(bytes: number, seconds: number): number {
	return Math.round(Math.min(25000, Math.max(500, (bytes * 8) / seconds / 1000)));
}

/** The largest part with the wanted shape. `across` and `down` place it: 0 is left or top, 0.5 the middle, 1 right or bottom. */
export function cropBox(width: number, height: number, ratio: number, across = 0.5, down = 0.5): Box {
	const wide = Math.min(width, height * ratio), high = Math.min(height, width / ratio);
	return { x: (width - wide) * across, y: (height - high) * down, width: wide, height: high };
}

/** Size of the box around a picture that was turned by `angle` degrees. */
export function turnedSize(width: number, height: number, angle: number): { width: number; height: number } {
	const turn = (angle * Math.PI) / 180;
	// Rounded, because the cosine of 90 degrees is not quite 0 in floating point.
	const cos = Math.round(Math.abs(Math.cos(turn)) * 1e9) / 1e9, sin = Math.round(Math.abs(Math.sin(turn)) * 1e9) / 1e9;
	return { width: width * cos + height * sin, height: width * sin + height * cos };
}

function createRecorder(stream: MediaStream, container: string, kbps: number): MediaRecorder {
	if (typeof MediaRecorder === "undefined") throw new Error("This browser does not support media recording.");
	const sound = stream.getAudioTracks().length > 0;
	const types = container === "WebM" || container === "MP4" ? recorderTypes(container, sound) : [...recorderTypes("WebM", sound), ...recorderTypes("MP4", sound)];
	for (const mimeType of types) {
		try {
			return new MediaRecorder(stream, { mimeType, videoBitsPerSecond: kbps * 1000 });
		} catch {
			// Try the next type.
		}
	}
	throw new Error(container === "MP4" ? "This browser cannot record MP4 with H.264, the kind that plays everywhere. Choose WebM, or use another browser for MP4." : "This browser cannot record the selected format. Choose Auto.");
}

interface FollowOptions {
	fps: number;
	signal?: AbortSignal;
	/** The sound that is recorded too. It is started here when the recorder already waits for it. */
	audio?: AudioContext;
	/** Called when recording begins, stops for a stall or a hidden tab, and goes on again. */
	onMoving?: (moving: boolean) => void;
	onPosition?: (seconds: number) => void;
}

/** Plays the video up to `end` and records while the picture moves. Returns the played seconds of the video. */
function follow(video: HTMLVideoElement, recorder: MediaRecorder, draw: () => void, end: number, { fps, signal, audio, onMoving, onPosition }: FollowOptions): Promise<number> {
	return new Promise((resolve, reject) => {
		let position = video.currentTime;
		let moved = performance.now();
		let begun = recorder.state !== "inactive";
		let moving = false;
		let over = false;
		const first = position;
		const finish = (problem?: unknown) => {
			over = true;
			clearInterval(timer);
			document.removeEventListener("visibilitychange", visibility);
			signal?.removeEventListener("abort", cancel);
			video.pause();
			if (problem) reject(problem);
			else resolve(position - first);
		};
		const cancel = () => finish(signal?.reason ?? new DOMException("Cancelled", "AbortError"));
		const play = async () => {
			try {
				// Starting the sound can take a second. The picture waits for it.
				if (begun) await audio?.resume();
				if (over || document.hidden) return;
				if (begun) draw();
				await video.play();
			} catch (problem) {
				if (!over && !document.hidden) finish(problem);
			}
		};
		const pauseRecording = () => {
			if (recorder.state !== "recording") return;
			recorder.pause();
			moving = false;
			onMoving?.(false);
		};
		const visibility = () => {
			moved = performance.now();
			if (!document.hidden) return void play();
			video.pause();
			pauseRecording();
		};
		const timer = setInterval(() => {
			if (document.hidden) return;
			const now = performance.now();
			if (video.currentTime !== position) {
				position = Math.min(video.currentTime, end);
				moved = now;
				draw();
				if (begun && recorder.state === "inactive") return finish(new Error("The browser stopped the recording early. Try again, or try a smaller picture size."));
				if (recorder.state !== "recording") {
					if (begun) recorder.resume();
					else recorder.start(250);
				}
				if (!moving) onMoving?.(true);
				begun = moving = true;
				onPosition?.(position);
				if (video.currentTime >= end || video.ended) finish();
			} else if (video.ended) finish();
			else if (now - moved > GIVE_UP_MS) finish(new Error("The video stopped playing before the end. Close other programs, or try a smaller picture size."));
			else if (now - moved > STALL_MS) pauseRecording();
		}, 1000 / fps);
		document.addEventListener("visibilitychange", visibility);
		signal?.addEventListener("abort", cancel);
		if (signal?.aborted) cancel();
		else void play();
	});
}

/**
 * Records whatever `play` draws on the canvas. `connect` adds the sound.
 *
 * Chromium takes 40 to 200 ms to start the sound encoder. Its WebM files lack that much sound at the start, and its MP4
 * files play the sound that much too early, because the MP4 writer lets both tracks begin at 0. So the recorder starts
 * there on an empty canvas with the sound stopped, and `follow` then starts picture and sound together.
 */
async function record(
	canvas: HTMLCanvasElement,
	{ fps, kbps, container }: RecordingOptions,
	connect: ((audio: AudioContext, output: AudioNode) => void) | undefined,
	play: (recorder: MediaRecorder, audio?: AudioContext) => Promise<number>,
): Promise<Recording> {
	if (!canvas.captureStream) throw new Error("This browser does not support canvas video capture.");
	const stream = canvas.captureStream(fps);
	const early = isChromiumRecorder();
	let audio: AudioContext | undefined;
	let recorder: MediaRecorder | undefined;
	try {
		if (connect) {
			try {
				audio = new AudioContext({ sampleRate: RECORDING_RATE });
			} catch {
				audio = new AudioContext();
			}
			const destination = audio.createMediaStreamDestination();
			destination.channelInterpretation = "speakers";
			// Keeps silence flowing when the sound ends early, so that it is as long as the picture.
			const silence = audio.createConstantSource();
			silence.offset.value = 0;
			silence.connect(destination);
			silence.start();
			const entry = audio.createDelay();
			entry.connect(destination);
			connect(audio, entry);
			if (early && container === "MP4") entry.delayTime.value = MP4_SOUND_DELAY_S;
			for (const track of destination.stream.getAudioTracks()) stream.addTrack(track);
			await audio.resume();
		}
		const active = createRecorder(stream, container, kbps);
		recorder = active;
		const chunks: Blob[] = [];
		const stopped = new Promise<void>((resolve) => {
			active.addEventListener("dataavailable", (event) => {
				if (event.data.size) chunks.push(event.data);
			});
			active.addEventListener("stop", () => resolve());
		});
		if (audio && early) {
			await audio.suspend();
			active.start(250);
			await new Promise((resolve) => setTimeout(resolve, WARM_UP_MS));
		}
		const seconds = await play(active, audio);
		// The last picture and the last sound need a moment to reach the recorder.
		await new Promise((resolve) => setTimeout(resolve, 100));
		if (active.state !== "inactive") active.stop();
		await stopped;
		if (!chunks.length) throw new Error("The browser returned an empty recording.");
		const type = (chunks[0].type || active.mimeType).split(";")[0];
		const result = { blob: new Blob(chunks, { type }), width: canvas.width, height: canvas.height, seconds };
		if (!type.endsWith("/webm")) return result;
		const { fillWebmDuration } = await import("@/lib/engines/webm-duration.js");
		return { ...result, blob: await fillWebmDuration(result.blob, seconds * 1000) };
	} finally {
		if (recorder && recorder.state !== "inactive") recorder.stop();
		for (const track of stream.getTracks()) track.stop();
		await audio?.close();
	}
}

function drawingOn(size: { width: number; height: number }): { canvas: HTMLCanvasElement; context: CanvasRenderingContext2D } {
	const canvas = document.createElement("canvas");
	canvas.width = size.width;
	canvas.height = size.height;
	const context = canvas.getContext("2d", { alpha: false });
	if (!context) throw new Error("This browser does not support canvas video capture.");
	return { canvas, context };
}

type Shape = Pick<ReencodeOptions, "crop" | "angle" | "maxWidth" | "maxHeight">;

/** The part of the picture that is used, the box it needs after turning, and the size of the result. */
function planPicture(video: { videoWidth: number; videoHeight: number }, { crop, angle = 0, maxWidth, maxHeight }: Shape) {
	const part = crop ?? { x: 0, y: 0, width: video.videoWidth, height: video.videoHeight };
	const turned = turnedSize(part.width, part.height, angle);
	return { part, turned, size: fitSize(turned.width, turned.height, maxWidth, maxHeight) };
}

/** Bit rate that keeps the look of the original. A smaller picture needs less, though not in full proportion. */
export function matchingKbps(video: { videoWidth: number; videoHeight: number }, bytes: number, seconds: number, shape: Shape): number {
	const { size } = planPicture(video, shape);
	const kept = Math.min(1, (size.width * size.height) / (video.videoWidth * video.videoHeight));
	return originalKbps(bytes * kept ** 0.75, seconds);
}

/** Records one part of one video, with the picture cropped, turned, sized and drawn on as asked. */
export async function reencodeVideo(video: HTMLVideoElement, options: ReencodeOptions): Promise<Recording> {
	const { start, end } = checkRange(options.start, options.end, video.duration);
	const { signal, speed = 1, angle = 0, overlay, soundtrack } = options;
	const { part, turned, size } = planPicture(video, options);
	const { canvas, context } = drawingOn(size);
	const draw = () => {
		context.fillRect(0, 0, size.width, size.height);
		context.save();
		context.translate(size.width / 2, size.height / 2);
		context.scale(size.width / turned.width, size.height / turned.height);
		context.rotate((angle * Math.PI) / 180);
		context.scale(options.flipX ? -1 : 1, options.flipY ? -1 : 1);
		context.drawImage(video, part.x, part.y, part.width, part.height, -part.width / 2, -part.height / 2, part.width, part.height);
		context.restore();
		if (overlay) {
			context.save();
			overlay(context, size.width, size.height, video.currentTime);
			context.restore();
		}
	};
	await seekVideo(video, start, signal);
	video.playbackRate = speed;
	video.preservesPitch = true;
	video.muted = !options.sound || Boolean(soundtrack);
	let replacement: AudioBufferSourceNode | undefined;
	let started = false;
	const connect = (audio: AudioContext, output: AudioNode) => {
		if (!soundtrack) return void audio.createMediaElementSource(video).connect(output);
		const buffer = audio.createBuffer(soundtrack.channels.length, soundtrack.channels[0].length, soundtrack.rate);
		soundtrack.channels.forEach((channel, index) => buffer.getChannelData(index).set(channel));
		replacement = audio.createBufferSource();
		replacement.buffer = buffer;
		replacement.loop = Boolean(soundtrack.loop);
		replacement.connect(output);
	};
	const result = await record(canvas, options, options.sound || soundtrack ? connect : undefined, (recorder, audio) =>
		follow(video, recorder, draw, end, {
			fps: options.fps,
			signal,
			audio,
			onPosition: (position) => options.onProgress?.((position - start) / (end - start)),
			onMoving: (moving) => {
				if (!replacement) return;
				// Holds the new soundtrack while the picture stands still, so that they stay together.
				if (moving) void audio?.resume();
				else void audio?.suspend();
				if (!started) replacement.start();
				started = true;
			},
		}).then((seconds) => seconds / speed));
	return result;
}

/** Records several videos one after another. Pictures of another shape get black bars. */
export async function joinVideos(videos: HTMLVideoElement[], options: RecordingOptions & { maxWidth: number; maxHeight: number }): Promise<Recording> {
	const [first] = videos;
	const size = fitSize(first.videoWidth, first.videoHeight, options.maxWidth, options.maxHeight);
	const { canvas, context } = drawingOn(size);
	const total = videos.reduce((sum, video) => sum + video.duration, 0);
	const drawer = (video: HTMLVideoElement) => () => {
		const scale = Math.min(size.width / video.videoWidth, size.height / video.videoHeight);
		// The first clip can be a pixel off after rounding to even numbers. Up to 2 pixels are stretched, not left black.
		const fill = (side: number, room: number) => (room - side * scale <= 2 ? room : side * scale);
		const width = fill(video.videoWidth, size.width), height = fill(video.videoHeight, size.height);
		context.fillRect(0, 0, size.width, size.height);
		context.drawImage(video, (size.width - width) / 2, (size.height - height) / 2, width, height);
	};
	for (const video of videos) {
		await seekVideo(video, 0, options.signal);
		video.muted = !options.sound;
	}
	const connect = (audio: AudioContext, output: AudioNode) => {
		for (const video of videos) audio.createMediaElementSource(video).connect(output);
	};
	return record(canvas, options, options.sound ? connect : undefined, async (recorder, audio) => {
		let done = 0;
		for (const video of videos) {
			await follow(video, recorder, drawer(video), video.duration, {
				fps: options.fps,
				signal: options.signal,
				audio,
				onPosition: (position) => options.onProgress?.((done + position) / total),
			});
			done += video.duration;
			if (video !== videos[videos.length - 1] && recorder.state === "recording") recorder.pause();
		}
		return done;
	});
}
