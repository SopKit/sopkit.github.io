import { beforeAll, describe, expect, it } from "bun:test";
import {
	formatOffset,
	hourStrip,
	offsetMinutesAt,
	overlapColumns,
	readZone,
	wallTimeAt,
	zonedWallTimeToInstant,
} from "@/lib/utilities/time-zone";
import {
	addFocusToStats,
	formatCountdown,
	initialPomodoroState,
	pomodoroReducer,
	remainingAt,
} from "@/lib/utilities/pomodoro";

describe("time-zone conversion", () => {
	// The first Intl.DateTimeFormat with a timeZone loads ICU zone data, which
	// can take many seconds on a busy CI machine; do it outside the test timeout.
	beforeAll(() => {
		new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", timeZoneName: "short" }).format(0);
	}, 120_000);

	it("converts 09:00 in Kolkata on 2026-11-15 to 03:30 UTC and 22:30 the day before in New York", () => {
		const wall = { year: 2026, month: 11, day: 15, hour: 9, minute: 0 };
		const r = zonedWallTimeToInstant(wall, "Asia/Kolkata");
		expect(r.status).toBe("ok");
		expect(new Date(r.instant).toISOString()).toBe("2026-11-15T03:30:00.000Z");
		const ny = readZone(r.instant, "America/New_York", wall);
		expect(ny.wall).toMatchObject({ year: 2026, month: 11, day: 14, hour: 22, minute: 30 });
		expect(ny.dayShift).toBe(-1);
		expect(ny.offsetMinutes).toBe(-300);
		expect(ny.isDst).toBe(false);
	}, 60_000);

	it("flags 02:30 on 2026-03-08 in New York as a DST gap and reads it as 03:30 EDT", () => {
		const r = zonedWallTimeToInstant({ year: 2026, month: 3, day: 8, hour: 2, minute: 30 }, "America/New_York");
		expect(r.status).toBe("gap");
		expect(new Date(r.instant).toISOString()).toBe("2026-03-08T07:30:00.000Z");
		expect(wallTimeAt(r.instant, "America/New_York")).toMatchObject({ hour: 3, minute: 30 });
	});

	it("flags 01:30 on 2026-11-01 in New York as ambiguous and returns the earlier (EDT) instant", () => {
		const r = zonedWallTimeToInstant({ year: 2026, month: 11, day: 1, hour: 1, minute: 30 }, "America/New_York");
		expect(r.status).toBe("ambiguous");
		expect(new Date(r.instant).toISOString()).toBe("2026-11-01T05:30:00.000Z");
	});

	it("reads summer offsets and labels", () => {
		const july = Date.UTC(2026, 6, 1, 12);
		expect(offsetMinutesAt(july, "Europe/London")).toBe(60);
		expect(offsetMinutesAt(july, "Asia/Kathmandu")).toBe(345);
		expect(formatOffset(330)).toBe("UTC+5:30");
		expect(formatOffset(-240)).toBe("UTC−4");
		expect(formatOffset(0)).toBe("UTC±0");
	});

	it("finds the working-hours overlap between London and Kolkata", () => {
		const { rows } = hourStrip({ year: 2026, month: 11, day: 16 }, "Europe/London", ["Europe/London", "Asia/Kolkata"]);
		// London 09:00-12:00 GMT is 14:30-17:30 IST: columns 9, 10, 11 and 12 (12:00 GMT = 17:30 IST).
		expect(overlapColumns(rows)).toEqual([9, 10, 11, 12]);
	});
});

describe("pomodoro reducer", () => {
	const t0 = 1_000_000;

	it("counts down from an absolute end time, not from ticks", () => {
		let s = initialPomodoroState();
		s = pomodoroReducer(s, { type: "start", now: t0 });
		expect(remainingAt(s, t0 + 60_000)).toBe(24 * 60_000);
		s = pomodoroReducer(s, { type: "pause", now: t0 + 90_000 });
		expect(s.status).toBe("paused");
		expect(s.remainingMs).toBe(25 * 60_000 - 90_000);
	});

	it("finishes a focus session even if the tab slept past the end", () => {
		let s = pomodoroReducer(initialPomodoroState(), { type: "start", now: t0 });
		s = pomodoroReducer(s, { type: "tick", now: t0 + 40 * 60_000 });
		expect(s.phase).toBe("short");
		expect(s.status).toBe("idle");
		expect(s.focusCompletedTotal).toBe(1);
		expect(s.lastEnd).toMatchObject({ phase: "focus", completed: true, focusMinutes: 25 });
	});

	it("gives a long break after the fourth focus session", () => {
		let s = initialPomodoroState();
		let now = t0;
		const phases: string[] = [];
		for (let i = 0; i < 8; i++) {
			s = pomodoroReducer(s, { type: "start", now });
			now = s.endsAt!;
			s = pomodoroReducer(s, { type: "tick", now });
			phases.push(s.phase);
		}
		expect(phases).toEqual(["short", "focus", "short", "focus", "short", "focus", "long", "focus"]);
	});

	it("skipping a focus session does not count it", () => {
		let s = pomodoroReducer(initialPomodoroState(), { type: "start", now: t0 });
		s = pomodoroReducer(s, { type: "skip", now: t0 + 1000 });
		expect(s.phase).toBe("short");
		expect(s.focusCompletedTotal).toBe(0);
		expect(s.lastEnd?.completed).toBe(false);
	});

	it("catches up several phases with auto-start", () => {
		let s = initialPomodoroState({ focusMinutes: 25, shortBreakMinutes: 5, longBreakMinutes: 15, longBreakEvery: 4, autoStartNext: true });
		s = pomodoroReducer(s, { type: "start", now: t0 });
		// 25 + 5 + 25 minutes later the second focus has just ended.
		s = pomodoroReducer(s, { type: "tick", now: t0 + 55 * 60_000 });
		expect(s.focusCompletedTotal).toBe(2);
		expect(s.phase).toBe("short");
		expect(s.status).toBe("running");
	});

	it("formats countdowns and daily stats", () => {
		expect(formatCountdown(25 * 60_000)).toBe("25:00");
		expect(formatCountdown(400)).toBe("00:01");
		expect(formatCountdown(65 * 60_000)).toBe("1:05:00");
		const now = new Date(2026, 10, 15, 10).getTime();
		const a = addFocusToStats(null, 25, now);
		const b = addFocusToStats(a, 25, now);
		expect(b).toEqual({ date: "2026-11-15", focusMinutes: 50, sessions: 2 });
		const next = addFocusToStats(b, 25, new Date(2026, 10, 16, 10).getTime());
		expect(next.focusMinutes).toBe(25);
	});
});
