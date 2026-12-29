/**
 * Timer and stopwatch state. Both are held as moments on the device clock
 * (Date.now()), never as a count of ticks, so a slowed-down background tab, a
 * reload or a laptop that slept cannot make them drift: the time shown is
 * always worked out from the clock when it is needed.
 */

export const MAX_TIMER_MS = 99 * 3_600_000 + 59 * 60_000 + 59_000;

const two = (n: number) => String(n).padStart(2, "0");

/** "4:59", or "1:04:59" from an hour up. Part of a second counts as a whole one, so 0:00 means finished. */
export function countdownText(ms: number): string {
	const total = Math.ceil(Math.max(0, ms) / 1000);
	const hours = Math.floor(total / 3600);
	const minutes = Math.floor(total / 60) % 60;
	return hours > 0 ? `${hours}:${two(minutes)}:${two(total % 60)}` : `${minutes}:${two(total % 60)}`;
}

/** "1 hour 5 minutes 30 seconds", without the empty parts. */
export function lengthWords(ms: number): string {
	const total = Math.round(Math.max(0, ms) / 1000);
	const parts: [number, string][] = [
		[Math.floor(total / 3600), "hour"],
		[Math.floor(total / 60) % 60, "minute"],
		[total % 60, "second"],
	];
	return parts.filter(([n]) => n > 0).map(([n, unit]) => `${n} ${unit}${n === 1 ? "" : "s"}`).join(" ") || "0 seconds";
}

/** "02:05.37", or "1:02:05.37" from an hour up. Hundredths are cut off, not rounded, as on a sports watch. */
export function stopwatchText(ms: number): string {
	const hundredths = Math.floor(Math.max(0, ms) / 10);
	const seconds = Math.floor(hundredths / 100);
	const hours = Math.floor(seconds / 3600);
	const rest = `${two(Math.floor(seconds / 60) % 60)}:${two(seconds % 60)}.${two(hundredths % 100)}`;
	return hours > 0 ? `${hours}:${rest}` : rest;
}

/** Reads the three boxes of the timer. An empty box counts as 0. */
export function timerLength(hours: string, minutes: string, seconds: string): { ms: number } | { error: string } {
	const parts: number[] = [];
	for (const [raw, name, max] of [[hours, "Hours", 99], [minutes, "Minutes", 999], [seconds, "Seconds", 999]] as const) {
		const text = raw.trim();
		if (text !== "" && !/^\d+$/.test(text)) return { error: `${name} must be a whole number, 0 or more.` };
		if (Number(text) > max) return { error: `${name} can be ${max} at most.` };
		parts.push(Number(text));
	}
	const ms = (parts[0] * 3600 + parts[1] * 60 + parts[2]) * 1000;
	if (ms === 0) return { error: "Set a time longer than zero." };
	if (ms > MAX_TIMER_MS) return { error: "The longest timer is 99 hours 59 minutes 59 seconds." };
	return { ms };
}

export type TimerState =
	| { status: "idle" }
	| { status: "running"; totalMs: number; endsAt: number }
	| { status: "paused"; totalMs: number; leftMs: number }
	| { status: "done"; totalMs: number; endedAt: number };

export function timerLeft(state: TimerState, now: number, idleMs: number): number {
	if (state.status === "running") return Math.max(0, state.endsAt - now);
	if (state.status === "paused") return state.leftMs;
	return state.status === "done" ? 0 : idleMs;
}

/** A running timer whose end has passed becomes done, timed from the planned end and not from the moment it was noticed. */
export function settleTimer(state: TimerState, now: number): TimerState {
	return state.status === "running" && now >= state.endsAt ? { status: "done", totalMs: state.totalMs, endedAt: state.endsAt } : state;
}

const isTime = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n >= 0;

/** A saved timer after a reload. Anything unreadable gives null. */
export function readTimer(raw: string | null): TimerState | null {
	try {
		const s = JSON.parse(raw ?? "") as Record<string, unknown>;
		if (!isTime(s.totalMs) || s.totalMs === 0 || s.totalMs > 2 * MAX_TIMER_MS) return null;
		if (s.status === "running" && isTime(s.endsAt)) return { status: "running", totalMs: s.totalMs, endsAt: s.endsAt };
		if (s.status === "paused" && isTime(s.leftMs)) return { status: "paused", totalMs: s.totalMs, leftMs: s.leftMs };
		if (s.status === "done" && isTime(s.endedAt)) return { status: "done", totalMs: s.totalMs, endedAt: s.endedAt };
	} catch {
		// Nothing saved, or not ours.
	}
	return null;
}

export interface StopwatchState {
	/** Null while stopped. */
	startedAt: number | null;
	/** Time collected before the current start. */
	bankedMs: number;
	/** Total time at each lap press. */
	laps: number[];
}

export const NEW_STOPWATCH: StopwatchState = { startedAt: null, bankedMs: 0, laps: [] };

export function stopwatchElapsed(state: StopwatchState, now: number): number {
	return state.bankedMs + (state.startedAt === null ? 0 : Math.max(0, now - state.startedAt));
}

export function readStopwatch(raw: string | null): StopwatchState | null {
	try {
		const s = JSON.parse(raw ?? "") as Record<string, unknown>;
		const startedAt = s.startedAt === null ? null : isTime(s.startedAt) ? s.startedAt : undefined;
		if (startedAt === undefined || !isTime(s.bankedMs) || !Array.isArray(s.laps) || !s.laps.every(isTime)) return null;
		return { startedAt, bankedMs: s.bankedMs, laps: s.laps };
	} catch {
		return null;
	}
}

export interface Lap {
	number: number;
	lapMs: number;
	totalMs: number;
	/** Set only when there are at least two different lap times to compare. */
	note: "fastest" | "slowest" | "";
}

export function lapRows(totals: readonly number[]): Lap[] {
	const times = totals.map((total, i) => total - (totals[i - 1] ?? 0));
	const low = Math.min(...times);
	const high = Math.max(...times);
	return times.map((lapMs, i) => ({
		number: i + 1,
		lapMs,
		totalMs: totals[i],
		note: low === high ? "" : lapMs === low ? "fastest" : lapMs === high ? "slowest" : "",
	}));
}

export function lapsText(totals: readonly number[], separator: "\t" | ","): string {
	const rows = lapRows(totals).map((lap) => [lap.number, stopwatchText(lap.lapMs), stopwatchText(lap.totalMs)].join(separator));
	return [["Lap", "Lap time", "Total"].join(separator), ...rows].join("\n");
}
