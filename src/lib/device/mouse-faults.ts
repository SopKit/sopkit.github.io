// Fault detection for the mouse test. All times are milliseconds on the clock
// used by Event.timeStamp.

export const BUTTON_NAMES = ["Left", "Middle", "Right", "Back", "Forward"] as const;

/** Name for a MouseEvent.button value. */
export function buttonName(button: number): string {
	return BUTTON_NAMES[button] ?? `Button ${button + 1}`;
}

/* ---------- Double-click faults ---------- */

export const DEFAULT_THRESHOLD_MS = 80;
export const MIN_THRESHOLD_MS = 10;
export const MAX_THRESHOLD_MS = 300;
/** Presses of one button needed before the tool says it saw no fault. */
export const ENOUGH_PRESSES = 20;

export interface ButtonPress {
	id: number;
	button: number;
	t: number;
	/** Time since the previous press of the same button; null for the first. */
	gapMs: number | null;
}

export function addPress(list: ButtonPress[], button: number, t: number): ButtonPress[] {
	let previous: ButtonPress | undefined;
	for (let i = list.length - 1; i >= 0 && !previous; i--) {
		if (list[i].button === button) previous = list[i];
	}
	const id = (list[list.length - 1]?.id ?? 0) + 1;
	return [...list, { id, button, t, gapMs: previous ? t - previous.t : null }];
}

export function isTooFast(gapMs: number | null, thresholdMs: number): boolean {
	return gapMs !== null && gapMs < thresholdMs;
}

export interface ButtonSummary {
	button: number;
	presses: number;
	tooFast: number;
	shortestGapMs: number | null;
}

/** One entry per button that was pressed, in button order. */
export function summarisePresses(list: ButtonPress[], thresholdMs: number): ButtonSummary[] {
	const map = new Map<number, ButtonSummary>();
	for (const press of list) {
		const entry = map.get(press.button) ?? { button: press.button, presses: 0, tooFast: 0, shortestGapMs: null };
		entry.presses++;
		if (isTooFast(press.gapMs, thresholdMs)) entry.tooFast++;
		if (press.gapMs !== null && (entry.shortestGapMs === null || press.gapMs < entry.shortestGapMs)) {
			entry.shortestGapMs = press.gapMs;
		}
		map.set(press.button, entry);
	}
	return [...map.values()].sort((a, b) => a.button - b.button);
}

export function parseThreshold(text: string): { value: number | null; error: string | null } {
	const value = Number(text);
	if (text.trim() === "" || !Number.isFinite(value) || value < MIN_THRESHOLD_MS || value > MAX_THRESHOLD_MS) {
		return { value: null, error: `Enter a number from ${MIN_THRESHOLD_MS} to ${MAX_THRESHOLD_MS} milliseconds.` };
	}
	return { value, error: null };
}

/* ---------- Wheel ---------- */

export type WheelDirection = "up" | "down" | "left" | "right";

/** A change of direction this soon after the previous step counts as a flip. */
export const WHEEL_FLIP_MS = 100;

export interface WheelState {
	counts: Record<WheelDirection, number>;
	/** Steps that went the opposite way within WHEEL_FLIP_MS of the step before. */
	flips: number;
	last: { direction: WheelDirection; delta: number; unit: string; t: number } | null;
}

export function newWheelState(): WheelState {
	return { counts: { up: 0, down: 0, left: 0, right: 0 }, flips: 0, last: null };
}

const OPPOSITE: Record<WheelDirection, WheelDirection> = { up: "down", down: "up", left: "right", right: "left" };

export function wheelUnit(deltaMode: number): string {
	return deltaMode === 1 ? "lines" : deltaMode === 2 ? "pages" : "px";
}

export function addWheelStep(
	state: WheelState,
	step: { deltaX: number; deltaY: number; deltaMode: number; t: number },
): WheelState {
	const vertical = Math.abs(step.deltaY) >= Math.abs(step.deltaX);
	const delta = vertical ? step.deltaY : step.deltaX;
	if (delta === 0) return state;
	const direction: WheelDirection = vertical ? (delta < 0 ? "up" : "down") : delta < 0 ? "left" : "right";
	const flipped =
		state.last !== null && state.last.direction === OPPOSITE[direction] && step.t - state.last.t < WHEEL_FLIP_MS;
	return {
		counts: { ...state.counts, [direction]: state.counts[direction] + 1 },
		flips: state.flips + (flipped ? 1 : 0),
		last: { direction, delta, unit: wheelUnit(step.deltaMode), t: step.t },
	};
}

/* ---------- Movement event rate ---------- */

/** A longer pause than this ends a stretch of movement. */
export const MOVE_PAUSE_MS = 50;
const RATE_WINDOW_MS = 1000;
const RATE_MIN_SPAN_MS = 250;
const RATE_MIN_EVENTS = 10;

/**
 * Events per second over the latest unbroken stretch of movement (at most the
 * last second). Null when there is too little movement to measure.
 */
export function movementEventRate(times: number[]): number | null {
	const last = times.length - 1;
	let first = last;
	while (first > 0 && times[first] - times[first - 1] <= MOVE_PAUSE_MS && times[last] - times[first - 1] <= RATE_WINDOW_MS) {
		first--;
	}
	const span = times[last] - times[first];
	if (last - first + 1 < RATE_MIN_EVENTS || span < RATE_MIN_SPAN_MS) return null;
	return ((last - first) / span) * 1000;
}

/* ---------- Drag-hold check ---------- */

export const HOLD_TARGET_MS = 10_000;
/** A release followed by a new press this soon is treated as a dropout. */
export const HOLD_RETURN_MS = 150;

export interface HoldState {
	phase: "idle" | "holding" | "finished";
	button: number | null;
	startedAt: number;
	/** Set while the button is up and may still come back. */
	releasedAt: number | null;
	heldMs: number;
	/** Moments where the button let go and came back by itself. */
	drops: { atMs: number; gapMs: number }[];
}

export function newHold(): HoldState {
	return { phase: "idle", button: null, startedAt: 0, releasedAt: null, heldMs: 0, drops: [] };
}

export function holdDown(state: HoldState, button: number, t: number): HoldState {
	if (state.phase === "holding") {
		if (button !== state.button || state.releasedAt === null) return state;
		const gapMs = t - state.releasedAt;
		if (gapMs < HOLD_RETURN_MS) {
			return {
				...state,
				releasedAt: null,
				drops: [...state.drops, { atMs: state.releasedAt - state.startedAt, gapMs }],
			};
		}
	}
	return { ...newHold(), phase: "holding", button, startedAt: t };
}

export function holdUp(state: HoldState, button: number, t: number): HoldState {
	if (state.phase !== "holding" || button !== state.button || state.releasedAt !== null) return state;
	return { ...state, releasedAt: t };
}

export function holdTick(state: HoldState, now: number): HoldState {
	if (state.phase !== "holding") return state;
	const upTo = state.releasedAt ?? now;
	const heldMs = Math.min(HOLD_TARGET_MS, Math.max(0, upTo - state.startedAt));
	if (heldMs >= HOLD_TARGET_MS) return { ...state, phase: "finished", heldMs };
	if (state.releasedAt !== null && now - state.releasedAt >= HOLD_RETURN_MS) {
		return { ...state, phase: "finished", heldMs };
	}
	return { ...state, heldMs };
}

export type HoldVerdict = "held" | "dropped" | "early";

export function holdVerdict(state: HoldState): HoldVerdict | null {
	if (state.phase !== "finished") return null;
	if (state.drops.length > 0) return "dropped";
	return state.heldMs >= HOLD_TARGET_MS ? "held" : "early";
}
