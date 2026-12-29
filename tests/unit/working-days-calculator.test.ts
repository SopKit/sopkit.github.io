import { describe, expect, it } from "bun:test";
import { fromDay, isoDate, parseDate } from "@/lib/datetime/calendar";
import { addWorkingDays, countWorkingDays, OFFICIAL_LISTS, parseHolidays } from "@/lib/datetime/working-days";

const day = (iso: string) => parseDate(iso)!;
const WEEKEND = new Set([0, 6]);
const list = (id: string) => parseHolidays(OFFICIAL_LISTS.find((l) => l.id === id)!.days.join("\n"));

describe("counting", () => {
	it("counts both ends", () => {
		expect(countWorkingDays(day("2026-06-01"), day("2026-06-01"), WEEKEND, []).workingDays).toBe(1);
		expect(countWorkingDays(day("2026-06-06"), day("2026-06-07"), WEEKEND, []).workingDays).toBe(0);
		// June 2026 starts on a Monday and has 22 weekdays.
		expect(countWorkingDays(day("2026-06-01"), day("2026-06-30"), WEEKEND, []).workingDays).toBe(22);
	});
	it("agrees with a day-by-day walk for any start, length and days off", () => {
		for (const off of [new Set<number>(), new Set([0]), WEEKEND, new Set([5, 6]), new Set([0, 1, 2, 3, 4, 5, 6])]) {
			for (let start = day("2026-12-20"); start < day("2027-01-03"); start++) {
				for (const length of [0, 1, 6, 7, 8, 13, 100]) {
					let walked = 0;
					for (let d = start; d <= start + length; d++) if (!off.has(fromDay(d).weekday)) walked++;
					expect(countWorkingDays(start, start + length, off, []).workingDays).toBe(walked);
				}
			}
		}
	});
	it("takes a holiday off once and not when it falls on a day off", () => {
		const { holidays } = parseHolidays("2026-06-05\n5 June 2026 again\n2026-06-06 Saturday\n2027-01-01 outside");
		const count = countWorkingDays(day("2026-06-01"), day("2026-06-30"), WEEKEND, holidays);
		expect(count.workingDays).toBe(21);
		expect(count.holidays.length).toBe(1);
		expect(count.holidaysOnDaysOff.length).toBe(1);
	});
	it("gives the usual yearly totals for official lists", () => {
		// 2027 has 261 weekdays; 11 US federal holidays plus the observed New Year's Day 2028 fall on weekdays.
		expect(countWorkingDays(day("2027-01-01"), day("2027-12-31"), WEEKEND, []).workingDays).toBe(261);
		expect(countWorkingDays(day("2027-01-01"), day("2027-12-31"), WEEKEND, list("us").holidays).workingDays).toBe(249);
		expect(countWorkingDays(day("2027-01-01"), day("2027-12-31"), WEEKEND, list("ew").holidays).workingDays).toBe(253);
		// Four of the Indian dates are at a weekend: 15 August, 2 and 9 October, 14 November, and 25 December makes five.
		expect(countWorkingDays(day("2027-01-01"), day("2027-12-31"), WEEKEND, list("in").holidays).workingDays).toBe(250);
	});
});

describe("official lists", () => {
	it("hold only real dates, once each", () => {
		for (const { id, days } of OFFICIAL_LISTS) {
			const { holidays, bad } = list(id);
			expect(bad).toEqual([]);
			expect(holidays.length).toBe(days.length);
			expect(holidays.every((h) => h.name)).toBe(true);
		}
	});
	it("have US and UK holidays on weekdays, as they are observed", () => {
		for (const id of ["us", "ew"]) for (const h of list(id).holidays) expect(WEEKEND.has(fromDay(h.day).weekday)).toBe(false);
	});
});

describe("reading holidays", () => {
	it("accepts dates with month names and refuses ambiguous ones", () => {
		const { holidays, bad } = parseHolidays("26 January 2027 Republic Day\nMarch 26th, 2027: Good Friday\n25 Dec 2027\n03/04/2027\n2027-02-30\nMa 3 2027");
		expect(holidays.map((h) => [isoDate(h.day), h.name])).toEqual([["2027-01-26", "Republic Day"], ["2027-03-26", "Good Friday"], ["2027-12-25", ""]]);
		expect(bad).toEqual(["03/04/2027", "2027-02-30", "Ma 3 2027"]);
	});
});

describe("finding a date", () => {
	it("starts counting on the next day and skips weekends and holidays", () => {
		// 2 January 2026 is a Friday.
		expect(isoDate(addWorkingDays(day("2026-01-02"), 1, WEEKEND, [])!)).toBe("2026-01-05");
		expect(isoDate(addWorkingDays(day("2026-12-23"), 5, WEEKEND, list("ew").holidays)!)).toBe("2027-01-04");
		expect(isoDate(addWorkingDays(day("2026-01-05"), -1, WEEKEND, [])!)).toBe("2026-01-02");
		expect(addWorkingDays(day("2026-01-05"), 0, WEEKEND, [])).toBe(day("2026-01-05"));
	});
	it("gives up when no day is a working day or the calendar ends", () => {
		expect(addWorkingDays(day("2026-01-05"), 1, new Set([0, 1, 2, 3, 4, 5, 6]), [])).toBeNull();
		expect(addWorkingDays(day("9999-12-30"), 5, WEEKEND, [])).toBeNull();
	});
});
