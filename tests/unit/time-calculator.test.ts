import { describe, expect, it } from "bun:test";
import { clock, parseDuration, shiftClock, sumDurations } from "@/lib/datetime/duration";

describe("reading a time", () => {
	it("reads the usual ways of writing 90 minutes", () => {
		for (const text of ["1h 30m", "1h30m", "1:30", "1:30:00", "90m", "90 min", "1.5h", "1.5 hours", "1 hour 30 minutes", "1 hour and 30 minutes", "1 hr, 30 mins", "PT1H30M", "5400s", "P0DT1H30M"]) {
			expect(parseDuration(text)).toBe(5400);
		}
	});
	it("reads 1:30 as minutes and seconds when asked", () => {
		expect(parseDuration("1:30", "ms")).toBe(90);
		expect(parseDuration("1:30:00", "ms")).toBe(5400);
	});
	it("reads days, weeks in ISO form and fractions", () => {
		expect(parseDuration("2 days 3h")).toBe(2 * 86400 + 3 * 3600);
		expect(parseDuration("P1W")).toBe(604800);
		expect(parseDuration("0:00:01.5")).toBe(1.5);
	});
	it("refuses what it cannot read", () => {
		for (const bad of ["", "abc", "90", "1:75", "1h 30x", "P", "PT", "1:2:3:4", "5 months", "1h30"]) expect(() => parseDuration(bad)).toThrow();
		expect(() => parseDuration("90")).toThrow("no unit");
	});
});

describe("adding a list", () => {
	it("totals a working week with a deduction", () => {
		const result = sumDurations("7:45\n8:10\n7:50\n\n8:00\n6h 35m\n- 45m", "hm");
		if ("error" in result) throw new Error(result.error);
		// 7:45 + 8:10 + 7:50 + 8:00 + 6:35 = 38:20, less 0:45.
		expect(clock(result.total)).toBe("37:35:00");
		expect(result.lines.map((l) => l.line)).toEqual([1, 2, 3, 5, 6, 7]);
	});
	it("names the line that is wrong", () => {
		expect(sumDurations("1:00\nlunch", "hm")).toEqual({ error: expect.stringContaining("Line 2") });
		expect(sumDurations(" \n", "hm")).toHaveProperty("error");
	});
	it("can go below zero", () => {
		const result = sumDurations("1h\n-90m", "hm");
		expect("total" in result && result.total).toBe(-1800);
	});
});

describe("clock time plus or minus", () => {
	const at = (h: number, m = 0) => h * 3600 + m * 60;
	it("rolls over midnight in both directions", () => {
		expect(shiftClock(at(9, 30), at(8, 45))).toEqual({ time: at(18, 15), days: 0 });
		expect(shiftClock(at(22), at(8))).toEqual({ time: at(6), days: 1 });
		expect(shiftClock(at(1), -at(2, 30))).toEqual({ time: at(22, 30), days: -1 });
		expect(shiftClock(at(12), at(72))).toEqual({ time: at(12), days: 3 });
		expect(shiftClock(0, 86400)).toEqual({ time: 0, days: 1 });
	});
});
