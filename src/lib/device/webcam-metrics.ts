/** Pure measurements behind the webcam test: frame rate, resolution and brightness. */

export interface FrameSample {
	/** When the frame was shown, in milliseconds. */
	time: number;
	/** Running total of frames shown so far. Gaps in it are frames the callback missed. */
	count: number;
}

/** Drop samples older than the window, always keeping the newest one. */
export function trimFrames(samples: FrameSample[], now: number, windowMs: number): FrameSample[] {
	const kept = samples.filter((s) => now - s.time <= windowMs);
	return kept.length > 0 ? kept : samples.slice(-1);
}

/**
 * Frames per second between the first and last sample. The frame counter is used
 * rather than the number of callbacks, so a busy page does not lower the reading.
 */
export function framesPerSecond(samples: FrameSample[]): number | null {
	if (samples.length < 2) return null;
	const first = samples[0];
	const last = samples[samples.length - 1];
	const elapsed = last.time - first.time;
	const frames = last.count - first.count;
	if (elapsed <= 0 || frames <= 0) return null;
	return (frames * 1000) / elapsed;
}

export interface VideoSize {
	width: number;
	height: number;
}

export interface ProbeSize extends VideoSize {
	label: string;
}

export const PROBE_SIZES: readonly ProbeSize[] = [
	{ label: "VGA", width: 640, height: 480 },
	{ label: "HD (720p)", width: 1280, height: 720 },
	{ label: "Full HD (1080p)", width: 1920, height: 1080 },
	{ label: "QHD (1440p)", width: 2560, height: 1440 },
	{ label: "4K (2160p)", width: 3840, height: 2160 },
];

export type ProbeMatch = "exact" | "rotated" | "different";

/** Compare what was asked for with the size of a real frame. Phones held upright deliver it on its side. */
export function matchSize(asked: VideoSize, got: VideoSize): ProbeMatch {
	if (asked.width === got.width && asked.height === got.height) return "exact";
	if (asked.width === got.height && asked.height === got.width) return "rotated";
	return "different";
}

export function megapixels(size: VideoSize): number {
	return (size.width * size.height) / 1_000_000;
}

function gcd(a: number, b: number): number {
	return b === 0 ? a : gcd(b, a % b);
}

/** "16:9", "4:3", or a decimal such as "1.85:1" when the exact ratio is not a familiar one. */
export function aspectRatio(size: VideoSize): string {
	if (size.width <= 0 || size.height <= 0) return "";
	const d = gcd(size.width, size.height);
	const w = size.width / d;
	const h = size.height / d;
	if (Math.max(w, h) <= 21) return `${w}:${h}`;
	return `${(size.width / size.height).toFixed(2)}:1`;
}

export interface Brightness {
	/** Mean of the whole picture, 0 (black) to 100 (white). */
	average: number;
	/** Mean of the middle of the picture, where a face usually is. */
	centre: number;
	/** Mean of everything outside the middle. */
	surround: number;
	/** Percentage of pixels at or above 98% brightness, where detail is lost. */
	blownOut: number;
}

/**
 * Average brightness of RGBA pixels, using the Rec. 709 luma weights on the
 * stored (gamma-encoded) values. The centre is the middle half of the width by
 * the middle half of the height.
 */
export function measureBrightness(rgba: ArrayLike<number>, width: number, height: number): Brightness | null {
	if (width <= 0 || height <= 0 || rgba.length < width * height * 4) return null;
	let centreSum = 0;
	let centreCount = 0;
	let outerSum = 0;
	let outerCount = 0;
	let blown = 0;
	for (let y = 0; y < height; y++) {
		const innerRow = y >= height / 4 && y < (height * 3) / 4;
		for (let x = 0; x < width; x++) {
			const i = (y * width + x) * 4;
			const luma = (0.2126 * rgba[i] + 0.7152 * rgba[i + 1] + 0.0722 * rgba[i + 2]) / 2.55;
			if (luma >= 98) blown++;
			if (innerRow && x >= width / 4 && x < (width * 3) / 4) {
				centreSum += luma;
				centreCount++;
			} else {
				outerSum += luma;
				outerCount++;
			}
		}
	}
	const total = centreCount + outerCount;
	return {
		average: (centreSum + outerSum) / total,
		centre: centreCount > 0 ? centreSum / centreCount : 0,
		surround: outerCount > 0 ? outerSum / outerCount : 0,
		blownOut: (blown * 100) / total,
	};
}

export type LightVerdict = "black" | "dark" | "backlit" | "fine" | "bright";

/** Cut-offs chosen for this page, on the 0 to 100 scale of `measureBrightness`. */
export const LIGHT_LIMITS = { black: 3, dark: 25, bright: 75, backlitGap: 25 } as const;

export function lightVerdict(b: Brightness): LightVerdict {
	if (b.average < LIGHT_LIMITS.black) return "black";
	if (b.average < LIGHT_LIMITS.dark) return "dark";
	if (b.average > LIGHT_LIMITS.bright) return "bright";
	if (b.surround - b.centre >= LIGHT_LIMITS.backlitGap) return "backlit";
	return "fine";
}
