import { describe, expect, it } from "bun:test";
import { lapRows, lapsText, readStopwatch, stopwatchElapsed, stopwatchText } from "@/lib/datetime/clock";

describe("stopwatch", () => {
	it("shows hundredths, cut off and not rounded", () => {
		expect(stopwatchText(0)).toBe("00:00.00");
		expect(stopwatchText(125_379)).toBe("02:05.37");
		expect(stopwatchText(59_999)).toBe("00:59.99");
		expect(stopwatchText(3_725_370)).toBe("1:02:05.37");
	});
	it("adds the time before a stop to the time since the last start", () => {
		expect(stopwatchElapsed({ startedAt: null, bankedMs: 4_000, laps: [] }, 99)).toBe(4_000);
		expect(stopwatchElapsed({ startedAt: 10_000, bankedMs: 4_000, laps: [] }, 13_500)).toBe(7_500);
		// The device clock was set back: the time shown stops growing but never goes below what was measured.
		expect(stopwatchElapsed({ startedAt: 10_000, bankedMs: 4_000, laps: [] }, 9_000)).toBe(4_000);
	});
	it("splits totals into laps and marks the extremes", () => {
		const rows = lapRows([61_000, 119_500, 182_000]);
		expect(rows.map((r) => r.lapMs)).toEqual([61_000, 58_500, 62_500]);
		expect(rows.map((r) => r.note)).toEqual(["", "fastest", "slowest"]);
		expect(lapRows([5_000]).map((r) => r.note)).toEqual([""]);
		expect(lapRows([5_000, 10_000]).map((r) => r.note)).toEqual(["", ""]);
	});
	it("writes laps for a spreadsheet", () => {
		expect(lapsText([61_000, 119_500], ",")).toBe("Lap,Lap time,Total\n1,01:01.00,01:01.00\n2,00:58.50,01:59.50");
	});
	it("comes back after a reload and ignores rubbish", () => {
		const run = { startedAt: 1_000, bankedMs: 0, laps: [500] };
		expect(readStopwatch(JSON.stringify(run))).toEqual(run);
		for (const bad of [null, "", "{}", '{"startedAt":"x","bankedMs":0,"laps":[]}', '{"startedAt":null,"bankedMs":0,"laps":["a"]}']) expect(readStopwatch(bad)).toBeNull();
	});
});
