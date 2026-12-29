/**
 * Statistics for the refresh rate test. Input is a list of
 * requestAnimationFrame timestamps in milliseconds; nothing here touches the DOM.
 *
 * Browsers round these timestamps (to 0.1 ms or 1 ms, depending on the
 * browser), so a plain "1000 / median interval" is too coarse: at 144 Hz a
 * 1 ms clock gives a median of 7 ms, which reads as 142.9 Hz. The median is
 * therefore used only to find the length of one refresh. Each interval is then
 * expressed as a whole number of refreshes, and the rate is the total number of
 * refreshes divided by the total time, where the rounding cancels out.
 */

/** Refresh rates screens are sold with. */
export const COMMON_RATES = [60, 75, 90, 100, 120, 144, 165, 180, 200, 240, 280, 360, 480, 500] as const;

/** Readings this close to a common rate count as that rate (59.94 Hz is 0.1% from 60). */
export const MATCH_TOLERANCE = 0.015;

/** Intervals longer than this are a hidden tab, a sleeping computer or a frozen page, not dropped frames. */
export const GAP_MS = 250;

/** Frames drawn while the page is still loading are ignored. */
export const WARMUP_MS = 500;

/** Clean time needed before a result is shown. */
export const MEASURE_MS = 4000;

export type Confidence = "high" | "medium" | "low";

export interface FrameAnalysis {
	/** Refreshes per second. */
	hz: number;
	/** Length of one frame in milliseconds. */
	intervalMs: number;
	/** Median of the raw intervals, before refining. */
	medianMs: number;
	/** Intervals that were counted. */
	intervals: number;
	/** Refreshes that passed without a new frame. */
	dropped: number;
	/** Share of refreshes that were dropped, 0 to 1. */
	droppedShare: number;
	/** Share of intervals that lasted about one refresh, 0 to 1. */
	steadyShare: number;
	/** Time covered after removing the warm-up and gaps. */
	cleanMs: number;
	/** Gaps that were thrown away. */
	gaps: number;
}

export interface RateMatch {
	/** Nearest rate from COMMON_RATES. */
	rate: number;
	/** Distance from that rate as a fraction of it, always positive. */
	offBy: number;
	/** True when the reading is within MATCH_TOLERANCE. */
	matches: boolean;
	/** Set when the reading is about half of a common rate, which is what power saving usually looks like. */
	halfOf: number | null;
}

export function median(values: readonly number[]): number {
	if (values.length === 0) return Number.NaN;
	const sorted = [...values].sort((a, b) => a - b);
	const mid = Math.floor(sorted.length / 2);
	return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function analyzeFrames(
	timestamps: readonly number[],
	{ warmupMs = WARMUP_MS, gapMs = GAP_MS }: { warmupMs?: number; gapMs?: number } = {},
): FrameAnalysis | null {
	const deltas: number[] = [];
	let gaps = 0;
	// The warm-up restarts after every gap: the first frames after a wake-up are uneven too.
	let segmentStart = timestamps[0];
	for (let i = 1; i < timestamps.length; i++) {
		const delta = timestamps[i] - timestamps[i - 1];
		if (delta > gapMs || delta < 0) {
			gaps++;
			segmentStart = timestamps[i];
			continue;
		}
		if (delta > 0 && timestamps[i - 1] - segmentStart >= warmupMs) deltas.push(delta);
	}
	if (deltas.length < 10) return null;

	const medianMs = median(deltas);
	const singles = deltas.filter((d) => Math.round(d / medianMs) === 1);
	const refreshMs = singles.reduce((sum, d) => sum + d, 0) / singles.length;

	let refreshes = 0;
	let cleanMs = 0;
	let steady = 0;
	// A 1 ms clock alone can move an interval by up to 1 ms.
	const slack = Math.max(refreshMs * 0.15, 1.05);
	for (const d of deltas) {
		// May be 0 when one late frame is followed by an early one; the pair still adds up correctly.
		refreshes += Math.round(d / refreshMs);
		cleanMs += d;
		if (Math.abs(d - refreshMs) <= slack) steady++;
	}
	const hz = (refreshes * 1000) / cleanMs;
	const dropped = Math.max(0, refreshes - deltas.length);
	return {
		hz,
		intervalMs: 1000 / hz,
		medianMs,
		intervals: deltas.length,
		dropped,
		droppedShare: dropped / refreshes,
		steadyShare: steady / deltas.length,
		cleanMs,
		gaps,
	};
}

export function matchRate(hz: number): RateMatch {
	const nearest = (value: number) => COMMON_RATES.reduce((best, rate) => (Math.abs(rate - value) < Math.abs(best - value) ? rate : best), COMMON_RATES[0] as number);
	const rate = nearest(hz);
	const offBy = Math.abs(hz - rate) / rate;
	const matches = offBy <= MATCH_TOLERANCE;
	const doubled = nearest(hz * 2);
	const halfOf = !matches && Math.abs(hz * 2 - doubled) / doubled <= MATCH_TOLERANCE ? doubled : null;
	return { rate, offBy, matches, halfOf };
}

/** How far the reading can be trusted, from its length, its steadiness and whether it lands on a known rate. */
export function rateConfidence(a: FrameAnalysis): Confidence {
	if (a.cleanMs < 1500 || a.steadyShare < 0.75) return "low";
	const { matches, halfOf } = matchRate(a.hz);
	if (a.cleanMs >= 3000 && a.steadyShare >= 0.95 && (matches || halfOf !== null)) return "high";
	return "medium";
}

/**
 * How often a comparison lane should move to look like `fps` on a screen
 * drawing at `hz`: every n-th frame, or null when `hz` is not a multiple of
 * `fps` and the lane has to follow the clock (which makes it slightly uneven,
 * as it is for real 60 fps video on a 144 Hz screen).
 */
export function framesPerStep(hz: number, fps: number): number | null {
	const ratio = hz / fps;
	if (ratio <= 1.05) return 1;
	const whole = Math.round(ratio);
	return Math.abs(ratio - whole) / whole <= 0.02 ? whole : null;
}
