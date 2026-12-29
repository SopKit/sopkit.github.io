import { describe, expect, it } from "bun:test";
import { isoDate, parseDate } from "@/lib/datetime/calendar";
import { dayPay, noticeEnd, noticeStart, weekdayOnOrBefore, type NoticeInput } from "@/lib/datetime/notice-period";

const day = (s: string) => parseDate(s) as number;
const end = (given: string, length: number, unit: NoticeInput["unit"], givenDayCounts: boolean) => isoDate(noticeEnd({ given: day(given), length, unit, givenDayCounts }));

describe("notice in days", () => {
	it("ends one day earlier when the day notice is given counts", () => {
		expect(end("2026-11-15", 30, "days", false)).toBe("2026-12-15");
		expect(end("2026-11-15", 30, "days", true)).toBe("2026-12-14");
	});
	it("crosses a leap February", () => {
		expect(end("2028-02-01", 30, "days", false)).toBe("2028-03-02");
		expect(end("2027-02-01", 30, "days", false)).toBe("2027-03-03");
	});
	it("covers exactly the notice length either way", () => {
		for (const givenDayCounts of [true, false]) {
			const n: NoticeInput = { given: day("2027-01-20"), length: 90, unit: "days", givenDayCounts };
			expect(noticeEnd(n) - noticeStart(n) + 1).toBe(90);
		}
	});
});

describe("notice in months", () => {
	it("ends on the same date, or the day before when the first day counts", () => {
		expect(end("2027-01-10", 1, "months", false)).toBe("2027-02-10");
		expect(end("2027-01-10", 1, "months", true)).toBe("2027-02-09");
		expect(end("2026-12-01", 3, "months", true)).toBe("2027-02-28");
	});
	it("uses the last day of a shorter month", () => {
		expect(end("2027-01-31", 1, "months", false)).toBe("2027-02-28");
		expect(end("2027-01-31", 1, "months", true)).toBe("2027-02-28");
		expect(end("2028-01-31", 1, "months", false)).toBe("2028-02-29");
	});
});

describe("pay and weekends", () => {
	it("divides a month in the chosen way", () => {
		expect(dayPay(60_000, "30")).toBe(2000);
		expect(dayPay(52_000, "26")).toBe(2000);
		expect(dayPay(36_500, "365")).toBe(1200);
	});
	it("finds the Friday before a weekend", () => {
		expect(isoDate(weekdayOnOrBefore(day("2026-12-05")))).toBe("2026-12-04");
		expect(isoDate(weekdayOnOrBefore(day("2026-12-06")))).toBe("2026-12-04");
		expect(isoDate(weekdayOnOrBefore(day("2026-12-07")))).toBe("2026-12-07");
	});
});
