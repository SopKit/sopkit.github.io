/** Opens a video file in an unattached element and moves it to exact times. */

export class VideoError extends Error {}

const READY_MS = 20000;

function once(video: HTMLVideoElement, events: string[], act: () => void, signal?: AbortSignal, limit = READY_MS): Promise<void> {
	return new Promise((resolve, reject) => {
		const clear = () => {
			clearTimeout(timer);
			for (const event of events) video.removeEventListener(event, done);
			video.removeEventListener("error", failed);
			signal?.removeEventListener("abort", aborted);
		};
		const done = () => {
			clear();
			resolve();
		};
		const failed = () => {
			clear();
			reject(new VideoError("This browser cannot play the video, so it cannot be converted. MP4 with H.264 and WebM work in most browsers. iPhone videos in HEVC often open only in Safari."));
		};
		const aborted = () => {
			clear();
			reject(new DOMException("Cancelled", "AbortError"));
		};
		const timer = setTimeout(() => {
			clear();
			reject(new VideoError("The browser took too long to read this video. Try a shorter part or a smaller file."));
		}, limit);
		for (const event of events) video.addEventListener(event, done);
		video.addEventListener("error", failed);
		signal?.addEventListener("abort", aborted);
		if (signal?.aborted) aborted();
		else act();
	});
}

export interface VideoSource {
	video: HTMLVideoElement;
	duration: number;
	close(): void;
}

export async function openVideo(file: Blob): Promise<VideoSource> {
	const url = URL.createObjectURL(file);
	const video = document.createElement("video");
	video.muted = true;
	video.playsInline = true;
	video.preload = "auto";
	const close = () => {
		video.removeAttribute("src");
		video.load();
		URL.revokeObjectURL(url);
	};
	try {
		await once(video, ["loadeddata"], () => {
			video.src = url;
		});
		if (!video.videoWidth) throw new VideoError("This file has sound but no picture.");
		if (!Number.isFinite(video.duration)) {
			// Recordings made in a browser often lack a length. Jumping past the end makes the browser work it out.
			await once(video, ["durationchange"], () => {
				video.currentTime = 1e8;
			});
		}
		if (!Number.isFinite(video.duration) || video.duration <= 0) throw new VideoError("The length of this video could not be read.");
		return { video, duration: video.duration, close };
	} catch (error) {
		close();
		throw error;
	}
}

export async function seekVideo(video: HTMLVideoElement, seconds: number, signal?: AbortSignal): Promise<void> {
	// A hair after the frame starts, so that rounding cannot land on the one before.
	const target = Math.min(Math.max(0, seconds + 0.001), Math.max(0, video.duration - 0.01));
	if (Math.abs(video.currentTime - target) < 0.0005) return;
	await once(video, ["seeked"], () => {
		video.currentTime = target;
	}, signal);
}
