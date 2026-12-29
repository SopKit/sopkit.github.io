import { describe, expect, it } from "bun:test";
import { DEFAULT_POMODORO_SETTINGS, initialPomodoroState, pomodoroReducer, readPomodoro, remainingAt } from "@/lib/utilities/pomodoro";

const T0 = Date.UTC(2026, 11, 30, 9, 0, 0);
const MINUTE = 60_000;

describe("pomodoro after a reload", () => {
	it("goes on with the same end time", () => {
		const running = pomodoroReducer(initialPomodoroState(), { type: "start", now: T0 });
		const back = readPomodoro(JSON.stringify(running))!;
		expect(back).toEqual(running);
		expect(remainingAt(back, T0 + 10 * MINUTE)).toBe(15 * MINUTE);
	});
	it("ignores what it cannot read", () => {
		const idle = initialPomodoroState();
		for (const bad of [null, "", "{}", JSON.stringify({ ...idle, phase: "nap" }), JSON.stringify({ ...idle, status: "running" }), JSON.stringify({ ...idle, remainingMs: "x" })]) expect(readPomodoro(bad)).toBeNull();
	});
});

describe("a tab that slept", () => {
	it("credits every focus session that ended meanwhile when phases start by themselves", () => {
		let s = initialPomodoroState({ ...DEFAULT_POMODORO_SETTINGS, autoStartNext: true });
		s = pomodoroReducer(s, { type: "start", now: T0 });
		// Four sessions with three short breaks take 115 minutes, then a long break of 15.
		s = pomodoroReducer(s, { type: "tick", now: T0 + 120 * MINUTE });
		expect(s.focusCompletedTotal).toBe(4);
		expect(s.phase).toBe("long");
		expect(remainingAt(s, T0 + 120 * MINUTE)).toBe(10 * MINUTE);
	});
});
