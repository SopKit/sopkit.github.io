import { describe, expect, it } from "bun:test";
import { isoDate, parseDate, toDay } from "@/lib/datetime/calendar";
import { isoWeek, mondayOf, usWeek, weeksInYear } from "@/lib/datetime/week-number";

const week = (iso: string) => {
	const { year, week } = isoWeek(parseDate(iso)!);
	return `${year}-W${String(week).padStart(2, "0")}`;
};

describe("ISO weeks", () => {
	it("follows the examples of ISO 8601 around new year", () => {
		for (const [date, expected] of [
			["2005-01-01", "2004-W53"],
			["2005-01-02", "2004-W53"],
			["2005-12-31", "2005-W52"],
			["2007-01-01", "2007-W01"],
			["2007-12-31", "2008-W01"],
			["2008-12-29", "2009-W01"],
			["2009-12-31", "2009-W53"],
			["2010-01-03", "2009-W53"],
			["2026-12-30", "2026-W53"],
			["2027-01-03", "2026-W53"],
			["2027-01-04", "2027-W01"],
		]) expect(week(date)).toBe(expected);
	});
	it("knows the years with 53 weeks", () => {
		const long = Array.from({ length: 29 }, (_, i) => 2000 + i).filter((y) => weeksInYear(y) === 53);
		expect(long).toEqual([2004, 2009, 2015, 2020, 2026]);
		// 71 of every 400 years have a 53rd week.
		expect(Array.from({ length: 400 }, (_, i) => 2000 + i).filter((y) => weeksInYear(y) === 53).length).toBe(71);
	});
	it("turns a week back into its Monday", () => {
		expect(isoDate(mondayOf(2026, 1))).toBe("2025-12-29");
		expect(isoDate(mondayOf(2026, 53))).toBe("2026-12-28");
		for (let y = 1990; y < 2050; y++) for (let w = 1; w <= weeksInYear(y); w++) expect(isoWeek(mondayOf(y, w) + 6)).toEqual({ year: y, week: w, monday: mondayOf(y, w) });
	});
});

describe("US weeks", () => {
	it("puts 1 January in week 1 and changes on Sunday", () => {
		// 1 January 2026 is a Thursday, so Sunday 4 January opens week 2.
		expect(usWeek(toDay(2026, 1, 1))).toBe(1);
		expect(usWeek(toDay(2026, 1, 3))).toBe(1);
		expect(usWeek(toDay(2026, 1, 4))).toBe(2);
		expect(usWeek(toDay(2026, 12, 31))).toBe(53);
		// WEEKNUM examples from Microsoft: 9 March 2012 is week 10 counted from Sunday.
		expect(usWeek(toDay(2012, 3, 9))).toBe(10);
		// A leap year that starts on a Saturday reaches week 54.
		expect(usWeek(toDay(2000, 12, 31))).toBe(54);
	});
});
