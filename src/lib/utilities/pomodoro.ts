// Pure state machine for the Pomodoro Timer. Time is tracked as an absolute
// end timestamp (Date.now() based), never by counting interval ticks, so a
// throttled background tab still finishes each phase on time: the next tick
// simply observes that `now` has passed `endsAt`.

export type PomodoroPhase = "focus" | "short" | "long";
export type PomodoroStatus = "idle" | "running" | "paused";

export interface PomodoroSettings {
	focusMinutes: number;
	shortBreakMinutes: number;
	longBreakMinutes: number;
	/** A long break replaces the short one after this many focus sessions. */
	longBreakEvery: number;
	/** Start the next phase automatically when one ends. */
	autoStartNext: boolean;
}

export const DEFAULT_POMODORO_SETTINGS: PomodoroSettings = {
	focusMinutes: 25,
	shortBreakMinutes: 5,
	longBreakMinutes: 15,
	longBreakEvery: 4,
	autoStartNext: false,
};

export interface PhaseEnd {
	/** Increments with every finished or skipped phase; lets the UI react once. */
	id: number;
	phase: PomodoroPhase;
	next: PomodoroPhase;
	/** True when the phase ran to zero; false when it was skipped. */
	completed: boolean;
	/** Focus minutes credited by this event (0 for breaks and skips). */
	focusMinutes: number;
}

export interface PomodoroState {
	settings: PomodoroSettings;
	phase: PomodoroPhase;
	status: PomodoroStatus;
	/** Absolute end time while running, else null. */
	endsAt: number | null;
	/** Time left while idle or paused. */
	remainingMs: number;
	/** Focus sessions completed in the current long-break cycle and overall. */
	focusCompletedInCycle: number;
	focusCompletedTotal: number;
	lastEnd: PhaseEnd | null;
}

export type PomodoroAction =
	| { type: "start"; now: number }
	| { type: "pause"; now: number }
	| { type: "reset" }
	| { type: "skip"; now: number }
	| { type: "tick"; now: number }
	| { type: "settings"; settings: PomodoroSettings }
	| { type: "restore"; state: PomodoroState };

const MINUTE = 60_000;

export function clampSettings(s: PomodoroSettings): PomodoroSettings {
	const clamp = (v: number, lo: number, hi: number, fallback: number) =>
		Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : fallback;
	return {
		focusMinutes: clamp(s.focusMinutes, 1, 180, 25),
		shortBreakMinutes: clamp(s.shortBreakMinutes, 1, 60, 5),
		longBreakMinutes: clamp(s.longBreakMinutes, 1, 120, 15),
		longBreakEvery: clamp(s.longBreakEvery, 1, 12, 4),
		autoStartNext: Boolean(s.autoStartNext),
	};
}

export function phaseDurationMs(phase: PomodoroPhase, s: PomodoroSettings): number {
	const minutes =
		phase === "focus" ? s.focusMinutes : phase === "short" ? s.shortBreakMinutes : s.longBreakMinutes;
	return minutes * MINUTE;
}

export function initialPomodoroState(settings: PomodoroSettings = DEFAULT_POMODORO_SETTINGS): PomodoroState {
	const s = clampSettings(settings);
	return {
		settings: s,
		phase: "focus",
		status: "idle",
		endsAt: null,
		remainingMs: phaseDurationMs("focus", s),
		focusCompletedInCycle: 0,
		focusCompletedTotal: 0,
		lastEnd: null,
	};
}

/** Milliseconds left at `now`, never negative. */
export function remainingAt(state: PomodoroState, now: number): number {
	if (state.status === "running" && state.endsAt !== null) return Math.max(0, state.endsAt - now);
	return state.remainingMs;
}

/** Phase that follows `phase`, given focus sessions finished in this cycle after it. */
export function nextPhase(phase: PomodoroPhase, focusDoneInCycle: number, s: PomodoroSettings): PomodoroPhase {
	if (phase !== "focus") return "focus";
	return focusDoneInCycle > 0 && focusDoneInCycle % s.longBreakEvery === 0 ? "long" : "short";
}

/**
 * Close the current phase and move to the next. `endedAt` is when the phase
 * ended; with auto-start the next phase is timed from that moment, so a tab
 * that slept through several phases catches up correctly.
 */
function advance(state: PomodoroState, completed: boolean, endedAt: number, keepRunning: boolean): PomodoroState {
	const s = state.settings;
	const finishedFocus = completed && state.phase === "focus";
	const inCycle = finishedFocus ? state.focusCompletedInCycle + 1 : state.focusCompletedInCycle;
	const next = nextPhase(state.phase, state.phase === "focus" ? (finishedFocus ? inCycle : 0) : 0, s);
	const duration = phaseDurationMs(next, s);
	const lastEnd: PhaseEnd = {
		id: (state.lastEnd?.id ?? 0) + 1,
		phase: state.phase,
		next,
		completed,
		focusMinutes: finishedFocus ? s.focusMinutes : 0,
	};
	return {
		...state,
		phase: next,
		status: keepRunning ? "running" : "idle",
		endsAt: keepRunning ? endedAt + duration : null,
		remainingMs: duration,
		// A long break closes the cycle.
		focusCompletedInCycle: next === "long" ? 0 : state.phase === "long" ? 0 : inCycle,
		focusCompletedTotal: state.focusCompletedTotal + (finishedFocus ? 1 : 0),
		lastEnd,
	};
}

export function pomodoroReducer(state: PomodoroState, action: PomodoroAction): PomodoroState {
	switch (action.type) {
		case "start": {
			if (state.status === "running") return state;
			return { ...state, status: "running", endsAt: action.now + state.remainingMs };
		}
		case "pause": {
			if (state.status !== "running") return state;
			return { ...state, status: "paused", remainingMs: remainingAt(state, action.now), endsAt: null };
		}
		case "reset": {
			return {
				...state,
				status: "idle",
				endsAt: null,
				remainingMs: phaseDurationMs(state.phase, state.settings),
			};
		}
		case "skip": {
			const wasRunning = state.status === "running";
			return advance(state, false, action.now, wasRunning && state.settings.autoStartNext);
		}
		case "tick": {
			let next = state;
			// Bounded loop: a sleeping tab with auto-start may owe several phases.
			for (let i = 0; i < 50; i++) {
				if (next.status !== "running" || next.endsAt === null || action.now < next.endsAt) break;
				next = advance(next, true, next.endsAt, next.settings.autoStartNext);
			}
			return next;
		}
		case "settings": {
			const s = clampSettings(action.settings);
			const durationChanged = phaseDurationMs(state.phase, s) !== phaseDurationMs(state.phase, state.settings);
			// Only an idle timer picks up a new length immediately; a running or
			// paused phase keeps the time it started with.
			const remainingMs =
				state.status === "idle" && durationChanged ? phaseDurationMs(state.phase, s) : state.remainingMs;
			return { ...state, settings: s, remainingMs };
		}
		case "restore":
			return action.state;
		default:
			return state;
	}
}

/** A session saved before a reload. Null when there is none or it cannot be read. */
export function readPomodoro(raw: string | null): PomodoroState | null {
	try {
		const s = JSON.parse(raw ?? "") as PomodoroState;
		const time = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n >= 0;
		if (!["focus", "short", "long"].includes(s.phase) || !["idle", "running", "paused"].includes(s.status)) return null;
		if (!time(s.remainingMs) || !time(s.focusCompletedInCycle) || !time(s.focusCompletedTotal)) return null;
		if (s.status === "running" ? !time(s.endsAt) : s.endsAt !== null) return null;
		return { ...s, settings: clampSettings(s.settings), lastEnd: s.lastEnd && time(s.lastEnd.id) ? s.lastEnd : null };
	} catch {
		return null;
	}
}

/** "24:59"; hours appear only past 60 minutes ("1:05:00"). Rounds up so 0.4 s shows 00:01. */
export function formatCountdown(ms: number): string {
	const total = Math.ceil(Math.max(0, ms) / 1000);
	const h = Math.floor(total / 3600);
	const m = Math.floor((total % 3600) / 60);
	const s = total % 60;
	const mm = String(m).padStart(2, "0");
	const ss = String(s).padStart(2, "0");
	return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export const PHASE_LABELS: Record<PomodoroPhase, string> = {
	focus: "Focus",
	short: "Short break",
	long: "Long break",
};

export interface DailyStats {
	date: string; // YYYY-MM-DD in the visitor's local time
	focusMinutes: number;
	sessions: number;
}

export function localDateKey(now: number): string {
	const d = new Date(now);
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Add a finished focus session to today's stats; yesterday's totals are discarded. */
export function addFocusToStats(stats: DailyStats | null, minutes: number, now: number): DailyStats {
	const today = localDateKey(now);
	const base = stats && stats.date === today ? stats : { date: today, focusMinutes: 0, sessions: 0 };
	return { date: today, focusMinutes: base.focusMinutes + minutes, sessions: base.sessions + 1 };
}
