/** Frame timing, frame differences and size estimates for the video to GIF tool. */

export const FPS_MIN = 1;
export const FPS_MAX = 30;
export const SIDE_MIN = 80;
export const SIDE_MAX = 1280;
export const MAX_FRAMES = 600;

export interface FramePlan {
	/** Seconds into the video. */
	times: number[];
	/** Hundredths of a second, the only unit a GIF can store. */
	delays: number[];
}

/**
 * Spreads the frames over the range. A GIF delay is a whole number of
 * hundredths, so at 15 frames per second the delays alternate (7, 6, 7) and the
 * whole clip keeps its speed instead of running 5% slow.
 */
export function planFrames(start: number, end: number, fps: number): FramePlan {
	const count = Math.max(1, Math.round((end - start) * fps));
	const times: number[] = [];
	const delays: number[] = [];
	for (let i = 0; i < count; i++) {
		times.push(start + i / fps);
		delays.push(Math.round(((i + 1) * 100) / fps) - Math.round((i * 100) / fps));
	}
	return { times, delays };
}

export function outputSize(width: number, height: number, side: number): { width: number; height: number } {
	const scale = Math.min(1, side / Math.max(width, height));
	return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** Sum of the red, green and blue differences up to which a pixel counts as unchanged. */
export const SAME_COLOR = 20;

/**
 * Marks pixels that already look right as transparent, which is what makes a
 * GIF of a still scene small. `shown` holds the colours on screen after the
 * frames so far, so small errors are compared with what is really displayed and
 * cannot add up. Returns the number of pixels that changed.
 */
export function keepUnchanged(
	rgba: Uint8ClampedArray | Uint8Array,
	indexes: Uint8Array,
	palette: number[][],
	shown: Uint8Array,
	transparent: number,
	first: boolean,
): number {
	let changed = 0;
	for (let i = 0; i < indexes.length; i++) {
		const from = i * 4;
		const to = i * 3;
		if (!first) {
			const difference = Math.abs(rgba[from] - shown[to]) + Math.abs(rgba[from + 1] - shown[to + 1]) + Math.abs(rgba[from + 2] - shown[to + 2]);
			if (difference <= SAME_COLOR) {
				indexes[i] = transparent;
				continue;
			}
		}
		const [red, green, blue] = palette[indexes[i]];
		shown[to] = red;
		shown[to + 1] = green;
		shown[to + 2] = blue;
		changed++;
	}
	return changed;
}

/** Whole size from one full frame and a few sampled difference frames, in bytes. */
export function estimateBytes(fullFrame: number, samples: number[], frames: number): number {
	if (frames <= 1 || !samples.length) return fullFrame;
	return Math.round(fullFrame + (samples.reduce((sum, size) => sum + size, 0) / samples.length) * (frames - 1));
}

/** Positions of the sampled frames: spread over the clip, never the first frame. */
export function samplePositions(frames: number, wanted = 5): number[] {
	if (frames < 2) return [];
	const count = Math.min(wanted, frames - 1);
	return [...new Set(Array.from({ length: count }, (_, i) => Math.min(frames - 1, 1 + Math.floor(((i + 0.5) * (frames - 1)) / count))))];
}

export function formatSize(bytes: number): string {
	if (bytes < 1024) return `${bytes} bytes`;
	if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
	return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** Reads a time typed as seconds ("75.5") or as minutes and seconds ("1:15.5"). */
export function parseTime(text: string): number | null {
	const match = /^\s*(?:(?:(\d+):)?(\d+):)?(\d+(?:[.,]\d+)?|[.,]\d+)\s*$/.exec(text);
	if (!match) return null;
	return Number(match[1] ?? 0) * 3600 + Number(match[2] ?? 0) * 60 + Number(match[3].replace(",", "."));
}
