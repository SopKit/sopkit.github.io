/** Browser-side helpers for the webcam test: frame counting and the resolution probe. */
import { framesPerSecond, matchSize, type FrameSample, type ProbeMatch, type ProbeSize, type VideoSize } from "./webcam-metrics";

/**
 * Report every new frame of a playing video. Uses requestVideoFrameCallback,
 * then the decoded-frame counter. Returns null when the browser has neither.
 */
export function watchFrames(video: HTMLVideoElement, onSample: (sample: FrameSample) => void): (() => void) | null {
	if (typeof video.requestVideoFrameCallback === "function") {
		let handle = 0;
		let stopped = false;
		const step: VideoFrameRequestCallback = (_now, meta) => {
			if (stopped) return;
			onSample({ time: meta.presentationTime, count: meta.presentedFrames });
			handle = video.requestVideoFrameCallback(step);
		};
		handle = video.requestVideoFrameCallback(step);
		return () => {
			stopped = true;
			video.cancelVideoFrameCallback?.(handle);
		};
	}
	if (typeof video.getVideoPlaybackQuality === "function") {
		let last = -1;
		const timer = window.setInterval(() => {
			const count = video.getVideoPlaybackQuality().totalVideoFrames;
			if (count === last) return;
			last = count;
			onSample({ time: performance.now(), count });
		}, 50);
		return () => window.clearInterval(timer);
	}
	return null;
}

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

async function waitUntil(test: () => boolean, timeoutMs: number, signal: AbortSignal): Promise<boolean> {
	const end = performance.now() + timeoutMs;
	while (performance.now() < end) {
		if (signal.aborted) return false;
		if (test()) return true;
		await wait(50);
	}
	return test();
}

async function measureRate(video: HTMLVideoElement, ms: number, signal: AbortSignal): Promise<number | null> {
	const samples: FrameSample[] = [];
	const stop = watchFrames(video, (s) => samples.push(s));
	if (!stop) return null;
	await waitUntil(() => false, ms, signal);
	stop();
	return framesPerSecond(samples);
}

export interface ProbeResult {
	asked: ProbeSize;
	/** null when the browser says the camera has no such mode. */
	delivered: VideoSize | null;
	match: ProbeMatch | "refused";
	fps: number | null;
}

function isOverconstrained(error: unknown): boolean {
	return (error as { name?: string } | null)?.name === "OverconstrainedError";
}

/**
 * Switch the running camera to one exact size and look at the frames that come
 * out. Where the browser can say so, scaled-down copies of a larger mode are
 * ruled out, so a match is a mode the camera itself offers.
 */
export async function probeSize(track: MediaStreamTrack, video: HTMLVideoElement, asked: ProbeSize, signal: AbortSignal): Promise<ProbeResult> {
	const supported = navigator.mediaDevices.getSupportedConstraints() as MediaTrackSupportedConstraints & { resizeMode?: boolean };
	const request = (width: number, height: number) =>
		track.applyConstraints({
			width: { exact: width },
			height: { exact: height },
			frameRate: { ideal: 60 },
			...(supported.resizeMode ? { resizeMode: { exact: "none" } } : {}),
		} as MediaTrackConstraints);

	try {
		try {
			await request(asked.width, asked.height);
		} catch (error) {
			// A phone held upright may only accept the size on its side.
			if (!isOverconstrained(error) || video.videoHeight <= video.videoWidth) throw error;
			await request(asked.height, asked.width);
		}
	} catch (error) {
		if (isOverconstrained(error)) return { asked, delivered: null, match: "refused", fps: null };
		throw error;
	}

	await waitUntil(() => matchSize(asked, { width: video.videoWidth, height: video.videoHeight }) !== "different", 2000, signal);
	// Let the exposure and the new mode settle before timing it.
	await waitUntil(() => false, 400, signal);
	const fps = signal.aborted ? null : await measureRate(video, 1200, signal);
	const delivered = { width: video.videoWidth, height: video.videoHeight };
	return { asked, delivered, match: matchSize(asked, delivered), fps };
}
