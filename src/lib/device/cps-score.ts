// Scoring and run control for the CPS test. All times are milliseconds on the
// clock used by Event.timeStamp and performance.now().
//
// A run covers the half-open window [first press, first press + duration).
// The first press is counted at time 0 and a press exactly on the end is not,
// so the per-second counts always add up to the total.

export type CpsMode = "click" | "space";

export const CPS_DURATIONS = [1, 5, 10, 30, 60, 100] as const;
export type CpsDuration = (typeof CPS_DURATIONS)[number];

/** After a run the pad stays locked until this long after the last press. */
export const QUIET_MS = 1500;

/** Wait this long past the end for presses made in time but delivered late. */
export const DELIVERY_GRACE_MS = 80;

export type CpsPhase = "ready" | "running" | "cooldown" | "done";

export interface CpsRun {
	phase: CpsPhase;
	durationSec: number;
	startedAt: number | null;
	/** Times of the counted presses. */
	presses: number[];
	/** Presses that landed at or after the end and were not counted. */
	late: number;
	lastPressAt: number | null;
}

export function newRun(durationSec: number): CpsRun {
	return { phase: "ready", durationSec, startedAt: null, presses: [], late: 0, lastPressAt: null };
}

export function runEnd(run: CpsRun): number | null {
	return run.startedAt === null ? null : run.startedAt + run.durationSec * 1000;
}

/** Feed one press into the run. */
export function registerPress(run: CpsRun, t: number): CpsRun {
	if (run.phase === "ready" || run.phase === "done") {
		return { ...newRun(run.durationSec), phase: "running", startedAt: t, presses: [t], lastPressAt: t };
	}
	const end = runEnd(run) as number;
	if (t < end) return { ...run, presses: [...run.presses, t], lastPressAt: t };
	return { ...run, phase: "cooldown", late: run.late + 1, lastPressAt: t };
}

/** Move the run on with the clock: finish it, then unlock the pad after a pause. */
export function tickRun(run: CpsRun, now: number): CpsRun {
	const end = runEnd(run);
	if (end === null) return run;
	if (run.phase === "running" && now >= end + DELIVERY_GRACE_MS) return { ...run, phase: "cooldown" };
	if (run.phase === "cooldown" && now - Math.max(end, run.lastPressAt ?? end) >= QUIET_MS) {
		return { ...run, phase: "done" };
	}
	return run;
}

export interface CpsScore {
	clicks: number;
	durationSec: number;
	/** Counted presses divided by the full test length. */
	averageCps: number;
	/** Most presses inside any one-second window, wherever it starts. */
	peakCps: number;
	/** Presses in each whole second of the run. */
	perSecond: number[];
	/** Null when there are fewer than two gaps to compare. */
	gaps: { meanMs: number; spreadMs: number; spreadPercent: number; shortestMs: number; longestMs: number } | null;
}

export function peakPerSecond(times: number[]): number {
	let best = 0;
	let left = 0;
	for (let right = 0; right < times.length; right++) {
		while (times[right] - times[left] >= 1000) left++;
		best = Math.max(best, right - left + 1);
	}
	return best;
}

export function scorePresses(pressTimes: number[], durationSec: number): CpsScore {
	const sorted = [...pressTimes].sort((a, b) => a - b);
	const start = sorted[0] ?? 0;
	const times = sorted.filter((t) => t - start < durationSec * 1000);
	const perSecond = new Array<number>(durationSec).fill(0);
	for (const t of times) perSecond[Math.floor((t - start) / 1000)]++;

	const gapList = times.slice(1).map((t, i) => t - times[i]);
	let gaps: CpsScore["gaps"] = null;
	if (gapList.length >= 2) {
		const meanMs = gapList.reduce((sum, g) => sum + g, 0) / gapList.length;
		const variance = gapList.reduce((sum, g) => sum + (g - meanMs) ** 2, 0) / gapList.length;
		const spreadMs = Math.sqrt(variance);
		gaps = {
			meanMs,
			spreadMs,
			spreadPercent: meanMs > 0 ? (spreadMs / meanMs) * 100 : 0,
			shortestMs: Math.min(...gapList),
			longestMs: Math.max(...gapList),
		};
	}

	return {
		clicks: times.length,
		durationSec,
		averageCps: times.length / durationSec,
		peakCps: peakPerSecond(times),
		perSecond,
		gaps,
	};
}

/**
 * CPS so far. The first second divides by one full second, otherwise the first
 * click alone would read as thousands of clicks per second.
 */
export function liveCps(presses: number[], startedAt: number, now: number): number {
	return presses.length / Math.max(1, (now - startedAt) / 1000);
}

export function pressesInLastSecond(presses: number[], now: number): number {
	let count = 0;
	for (let i = presses.length - 1; i >= 0 && presses[i] > now - 1000; i--) count++;
	return count;
}

/** Best click count per mode and duration, keyed by bestKey(). */
export type BestScores = Record<string, number>;

export function bestKey(mode: CpsMode, durationSec: number): string {
	return `${mode}-${durationSec}`;
}

/** Keep only well-formed entries, because stored data can be edited or corrupt. */
export function cleanBests(stored: unknown): BestScores {
	const out: BestScores = {};
	if (typeof stored !== "object" || stored === null) return out;
	const source = stored as Record<string, unknown>;
	for (const mode of ["click", "space"] as const) {
		for (const duration of CPS_DURATIONS) {
			const value = source[bestKey(mode, duration)];
			if (typeof value === "number" && Number.isInteger(value) && value > 0) out[bestKey(mode, duration)] = value;
		}
	}
	return out;
}

export function withBest(stored: unknown, key: string, clicks: number): BestScores {
	const bests = cleanBests(stored);
	return clicks > (bests[key] ?? 0) ? { ...bests, [key]: clicks } : bests;
}
