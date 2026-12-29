import { describe, expect, it } from "bun:test";
import { addMonths, addWeekdays, daysInMonth, fromDay, isLeapYear, isoDate, longDate, MAX_DAY, MIN_DAY, parseDate, shiftDate, toDay, type DateShift } from "@/lib/datetime/calendar";

const shift = (start: string, change: Partial<DateShift>) =>
	isoDate(shiftDate(parseDate(start) as number, { years: 0, months: 0, weeks: 0, days: 0, sign: 1, weekdaysOnly: false, includeStart: false, ...change }));

describe("calendar basics", () => {
	it("agrees with known day numbers", () => {
		expect(toDay(1970, 1, 1)).toBe(0);
		expect(toDay(2000, 1, 1)).toBe(10957); // 946684800 / 86400
		expect(toDay(1, 1, 1)).toBe(MIN_DAY);
		expect(toDay(9999, 12, 31)).toBe(MAX_DAY);
	});
	it("knows leap years", () => {
		expect([1900, 2000, 2024, 2026, 2100].map(isLeapYear)).toEqual([false, true, true, false, false]);
		expect(daysInMonth(2028, 2)).toBe(29);
	});
	it("rejects dates that do not exist", () => {
		for (const bad of ["2026-02-29", "2026-04-31", "2026-13-01", "2026-1-1", "", "0000-01-01"]) expect(parseDate(bad)).toBeNull();
		expect(parseDate("2028-02-29")).not.toBeNull();
	});
	it("names weekdays", () => {
		expect(longDate(toDay(1969, 7, 20))).toBe("Sunday, 20 July 1969"); // Apollo 11 landing
		expect(longDate(toDay(2000, 1, 1))).toBe("Saturday, 1 January 2000");
	});
});

describe("adding and subtracting", () => {
	it("crosses month ends and leap days", () => {
		expect(shift("2026-01-31", { days: 1 })).toBe("2026-02-01");
		expect(shift("2028-02-28", { days: 1 })).toBe("2028-02-29");
		expect(shift("2026-02-28", { days: 1 })).toBe("2026-03-01");
		expect(shift("2026-12-31", { days: 1 })).toBe("2027-01-01");
		expect(shift("2024-01-01", { days: 366 })).toBe("2025-01-01");
	});
	it("does not lose a day when clocks change", () => {
		expect(shift("2026-03-07", { days: 2 })).toBe("2026-03-09"); // US change on 8 March 2026
		expect(shift("2026-10-24", { days: 2 })).toBe("2026-10-26"); // EU change on 25 October 2026
	});
	it("subtracts", () => {
		expect(shift("2026-03-01", { days: 1, sign: -1 })).toBe("2026-02-28");
		expect(shift("2026-01-15", { days: 90, sign: -1 })).toBe("2025-10-17"); // 15 + 31 + 30 + 14
	});
	it("matches cal: 90 days after 15 April 2026", () => {
		// April has 15 days left, May 31, June 30: 76. The other 14 are in July.
		expect(shift("2026-04-15", { days: 90 })).toBe("2026-07-14");
		expect(shift("2026-04-15", { days: 30 })).toBe("2026-05-15");
	});
	it("clamps months to the last day", () => {
		expect(shift("2026-01-31", { months: 1 })).toBe("2026-02-28");
		expect(shift("2028-01-31", { months: 1 })).toBe("2028-02-29");
		expect(shift("2024-02-29", { years: 1 })).toBe("2025-02-28");
		expect(shift("2026-03-31", { months: 1, sign: -1 })).toBe("2026-02-28");
		expect(isoDate(addMonths(toDay(2026, 1, 15), -13))).toBe("2024-12-15");
	});
	it("counts the start date as day 1", () => {
		expect(shift("2026-04-01", { days: 30, includeStart: true })).toBe("2026-04-30");
		expect(shift("2026-04-30", { days: 30, sign: -1, includeStart: true })).toBe("2026-04-01");
		expect(shift("2026-01-01", { years: 1, includeStart: true })).toBe("2026-12-31");
		expect(shift("2026-04-01", { days: 0, includeStart: true })).toBe("2026-04-01");
	});
});

describe("weekdays only", () => {
	/** Slow, obvious walk to compare with. */
	const walk = (start: number, count: number) => {
		let at = start;
		for (let left = Math.abs(count); left > 0; ) {
			at += Math.sign(count);
			if (![0, 6].includes(fromDay(at).weekday)) left--;
		}
		return at;
	};
	it("matches a day-by-day walk from every weekday, both ways", () => {
		for (let start = toDay(2026, 4, 13); start < toDay(2026, 4, 20); start++) {
			for (let n = -30; n <= 30; n++) expect(addWeekdays(start, n)).toBe(walk(start, n));
		}
	});
	it("gives familiar answers", () => {
		expect(shift("2026-04-17", { days: 1, weekdaysOnly: true })).toBe("2026-04-20"); // Friday to Monday
		expect(shift("2026-04-15", { days: 10, weekdaysOnly: true })).toBe("2026-04-29");
		expect(shift("2026-04-13", { days: 5, weekdaysOnly: true, includeStart: true })).toBe("2026-04-17"); // Monday to Friday
		expect(shift("2026-04-18", { days: 1, weekdaysOnly: true, includeStart: true })).toBe("2026-04-20");
	});
});
