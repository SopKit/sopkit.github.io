import { describe, expect, it } from "bun:test";
import { countdownText, lengthWords, readTimer, settleTimer, timerLeft, timerLength, type TimerState } from "@/lib/datetime/clock";
import { PATTERNS, rounds } from "@/lib/audio/alarm";

const T0 = Date.UTC(2026, 11, 30, 10, 0, 0);

describe("timer length", () => {
	it("adds the three boxes and treats an empty one as 0", () => {
		expect(timerLength("1", "5", "30")).toEqual({ ms: 3_930_000 });
		expect(timerLength("", "5", "")).toEqual({ ms: 300_000 });
		expect(timerLength("0", "90", "0")).toEqual({ ms: 5_400_000 });
	});
	it("refuses what it cannot use, with a reason", () => {
		for (const bad of [["0", "0", "0"], ["", "", ""], ["-1", "0", "0"], ["0", "1.5", "0"], ["100", "0", "0"], ["99", "999", "0"]]) expect("error" in timerLength(bad[0], bad[1], bad[2])).toBe(true);
	});
});

describe("countdown text", () => {
	it("rounds a part of a second up, so 0:00 appears only at the end", () => {
		expect(countdownText(300_000)).toBe("5:00");
		expect(countdownText(299_001)).toBe("5:00");
		expect(countdownText(299_000)).toBe("4:59");
		expect(countdownText(1)).toBe("0:01");
		expect(countdownText(0)).toBe("0:00");
		expect(countdownText(3_600_000)).toBe("1:00:00");
		expect(countdownText(359_999_000)).toBe("99:59:59");
	});
	it("says a length in words", () => {
		expect(lengthWords(3_930_000)).toBe("1 hour 5 minutes 30 seconds");
		expect(lengthWords(60_000)).toBe("1 minute");
	});
});

describe("timer state", () => {
	const running: TimerState = { status: "running", totalMs: 600_000, endsAt: T0 + 600_000 };
	it("reads the clock, so a sleeping tab is right again at once", () => {
		expect(timerLeft(running, T0 + 1_000, 0)).toBe(599_000);
		expect(timerLeft(running, T0 + 480_000, 0)).toBe(120_000);
		expect(timerLeft(running, T0 + 9_999_999, 0)).toBe(0);
	});
	it("finishes at the planned end, however late that is noticed", () => {
		expect(settleTimer(running, T0 + 599_999)).toBe(running);
		expect(settleTimer(running, T0 + 3_600_000)).toEqual({ status: "done", totalMs: 600_000, endedAt: T0 + 600_000 });
	});
	it("comes back after a reload and ignores rubbish", () => {
		expect(readTimer(JSON.stringify(running))).toEqual(running);
		expect(readTimer(JSON.stringify({ status: "paused", totalMs: 60_000, leftMs: 12_345 }))).toEqual({ status: "paused", totalMs: 60_000, leftMs: 12_345 });
		for (const bad of [null, "", "{", "null", "[]", '{"status":"running","totalMs":60000}', '{"status":"running","totalMs":-1,"endsAt":5}']) expect(readTimer(bad)).toBeNull();
	});
});

describe("alarm patterns", () => {
	it("fit inside their repeat time and fill the asked length", () => {
		for (const [name, { every, notes }] of Object.entries(PATTERNS)) {
			for (const note of notes) expect(note.at + note.length).toBeLessThan(every);
			expect(rounds(name as keyof typeof PATTERNS, 60) * every).toBeGreaterThan(57);
			expect(rounds(name as keyof typeof PATTERNS, 60) * every).toBeLessThanOrEqual(60);
		}
	});
});
