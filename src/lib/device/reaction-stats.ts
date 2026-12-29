/** Timing rules and statistics for the reaction time test. No DOM access here. */

export const ROUNDS = 5;
export const MIN_WAIT_MS = 2000;
export const MAX_WAIT_MS = 5000;

/**
 * A press sooner than this after the signal was started before the signal.
 * World Athletics uses the same limit for a false start in sprint races:
 * https://worldathletics.org/disciplines/sprint/100-metres
 */
export const GUESS_LIMIT_MS = 100;

/** With no press after this long the round is repeated. */
export const MISS_LIMIT_MS = 3000;

export type ReactionMode = "visual" | "sound";

export type Verdict = { kind: "early" } | { kind: "guess"; ms: number } | { kind: "valid"; ms: number };

/** Uniform random wait of 2 to 5 seconds. `random` returns 0 (inclusive) to 1 (exclusive), like Math.random. */
export function randomWait(random: () => number): number {
	return MIN_WAIT_MS + random() * (MAX_WAIT_MS - MIN_WAIT_MS);
}

/**
 * The time a press happened, on the performance.now() clock. Browsers stamp
 * the event when the system delivers it, so work on the page cannot delay it.
 * A stamp that is not on this clock is replaced by the current time.
 */
export function pressTime(eventTimeStamp: number, now: number): number {
	return eventTimeStamp > now - 1000 && eventTimeStamp <= now + 5 ? eventTimeStamp : now;
}

/** `signalAt` is null while the signal has not reached the screen or speaker. */
export function judgePress(pressedAt: number, signalAt: number | null): Verdict {
	if (signalAt === null || pressedAt < signalAt) return { kind: "early" };
	const ms = pressedAt - signalAt;
	return { kind: ms < GUESS_LIMIT_MS ? "guess" : "valid", ms };
}

export interface ReactionSummary {
	median: number;
	mean: number;
	best: number;
	slowest: number;
	/** Slowest minus best. */
	spread: number;
}

export function summarize(times: readonly number[]): ReactionSummary | null {
	if (times.length === 0) return null;
	const sorted = [...times].sort((a, b) => a - b);
	const mid = Math.floor(sorted.length / 2);
	const best = sorted[0];
	const slowest = sorted[sorted.length - 1];
	return {
		median: sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2,
		mean: times.reduce((sum, t) => sum + t, 0) / times.length,
		best,
		slowest,
		spread: slowest - best,
	};
}

/** Best scores kept on the device, separately for sight and sound. */
export interface BestScore {
	median: number;
	single: number;
}
export type BestScores = Partial<Record<ReactionMode, BestScore>>;

export function mergeBest(previous: BestScore | undefined, run: ReactionSummary): BestScore {
	return {
		median: Math.min(previous?.median ?? Number.POSITIVE_INFINITY, run.median),
		single: Math.min(previous?.single ?? Number.POSITIVE_INFINITY, run.best),
	};
}

/** Reads saved scores and drops anything that could not have come from this test. */
export function parseBest(raw: string | null): BestScores {
	if (!raw) return {};
	let data: unknown;
	try {
		data = JSON.parse(raw);
	} catch {
		return {};
	}
	const result: BestScores = {};
	const possible = (n: unknown): n is number => typeof n === "number" && n >= GUESS_LIMIT_MS && n <= MISS_LIMIT_MS;
	for (const mode of ["visual", "sound"] as const) {
		const entry = (data as Record<string, { median?: unknown; single?: unknown } | undefined> | null)?.[mode];
		if (entry && possible(entry.median) && possible(entry.single)) result[mode] = { median: entry.median, single: entry.single };
	}
	return result;
}

/**
 * When a sound scheduled at `startSeconds` on the audio clock leaves the
 * output, on the performance.now() clock. `output` is
 * AudioContext.getOutputTimestamp(): which moment of the audio clock is being
 * played, and when. Without a usable one, the current time plus the latency
 * the browser reports is used.
 */
export function soundOnset(
	startSeconds: number,
	output: { contextTime?: number; performanceTime?: number } | null,
	fallback: { currentTime: number; now: number; latencySeconds: number },
): number {
	const estimate = fallback.now + (startSeconds - fallback.currentTime + fallback.latencySeconds) * 1000;
	if (output?.contextTime && output.performanceTime) {
		const mapped = output.performanceTime + (startSeconds - output.contextTime) * 1000;
		// Some browsers return stale pairs; a gap this large cannot be output delay.
		if (Math.abs(mapped - estimate) < 1000) return mapped;
	}
	return estimate;
}
