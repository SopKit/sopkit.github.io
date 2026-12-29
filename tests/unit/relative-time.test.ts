import { afterAll, describe, expect, it } from "bun:test";
import { calendarDays, dayWord, gapBetween, gapWords, localInputValue, relativePhrase } from "@/lib/datetime/gap";

const zone = process.env.TZ;
const use = (tz: string) => {
	process.env.TZ = tz;
};
afterAll(() => {
	if (zone === undefined) delete process.env.TZ;
	else process.env.TZ = zone;
});

const gap = (a: string, b: string) => gapBetween(new Date(a), new Date(b));
const phrase = (a: string, b: string) => relativePhrase(gap(a, b));

describe("gap in calendar units", () => {
	it("splits into years, months, days and time", () => {
		use("UTC");
		expect(gapWords(gap("2024-02-29T10:00", "2026-04-15T12:05"))).toBe("2 years, 1 month, 17 days, 2 hours, 5 minutes");
		expect(gapWords(gap("2026-01-31T00:00", "2026-02-28T00:00"))).toBe("1 month");
		expect(gapWords(gap("2026-01-01T00:00", "2026-01-31T23:59"))).toBe("30 days, 23 hours, 59 minutes");
		expect(gapWords(gap("2026-01-01T00:00", "2026-01-01T00:00"))).toBe("0 seconds");
	});
	it("is the same size in both directions", () => {
		use("UTC");
		const forward = gap("2025-11-30T08:00", "2026-03-01T07:00");
		const back = gap("2026-03-01T07:00", "2025-11-30T08:00");
		expect({ ...back, sign: 1 }).toEqual({ ...forward });
		expect([forward.sign, back.sign]).toEqual([1, -1]);
	});
	it("keeps whole days whole across a clock change", () => {
		use("America/New_York");
		expect(gapWords(gap("2026-10-30T12:00", "2026-11-03T12:00"))).toBe("4 days");
		expect(gapWords(gap("2026-03-07T12:00", "2026-03-09T13:00"))).toBe("2 days, 1 hour");
	});
	it("can count days without months, for a countdown", () => {
		use("UTC");
		expect(gapBetween(new Date("2026-07-01T00:00"), new Date("2027-01-01T06:30"), { months: false })).toMatchObject({ years: 0, months: 0, days: 184, hours: 6, minutes: 30 });
	});
	it("adds back up to the later moment, over random pairs", () => {
		use("America/New_York");
		let seed = 7;
		const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
		for (let i = 0; i < 400; i++) {
			const a = new Date(Date.UTC(2020, 0, 1) + Math.floor(next() * 3e8) * 1000);
			const b = new Date(a.getTime() + Math.floor(next() * 1e8) * 1000);
			const g = gapBetween(a, b, { months: false });
			const back = new Date(a);
			back.setDate(back.getDate() + g.days);
			expect(back.getTime() + (g.hours * 3600 + g.minutes * 60 + g.seconds) * 1000).toBe(b.getTime());
		}
	});
});

describe("relative phrase", () => {
	it("rounds to the nearest whole unit and moves up when it is full", () => {
		use("UTC");
		expect(phrase("2026-04-15T12:00", "2026-04-15T11:59:01")).toBe("59 seconds ago");
		expect(phrase("2026-04-15T12:00", "2026-04-14T12:01")).toBe("1 day ago"); // 23 h 59 min
		expect(phrase("2026-04-15T12:00", "2026-04-14T14:29")).toBe("22 hours ago"); // 21 h 31 min
		expect(phrase("2026-04-15T12:00:42", "2026-04-29T12:00")).toBe("in 2 weeks"); // 13 days 23:59:18
		expect(phrase("2026-04-15T12:00", "2026-04-08T13:00")).toBe("1 week ago"); // 6 days 23 h
		expect(phrase("2026-04-15T12:00", "2024-08-15T12:00")).toBe("2 years ago"); // 1 year 8 months
		expect(phrase("2026-04-15T12:00", "2025-04-20T12:00")).toBe("1 year ago"); // 11 months 26 days
		expect(phrase("2026-04-15T12:00", "2026-02-20T12:00")).toBe("2 months ago"); // 1 month 23 days
		expect(phrase("2026-04-15T12:00", "2026-04-14T12:00")).toBe("1 day ago");
		expect(phrase("2026-04-15T12:00", "2026-04-29T12:00")).toBe("in 2 weeks");
		expect(phrase("2026-01-01T00:00", "2026-01-31T10:33")).toBe("in 4 weeks"); // still January
		expect(phrase("2026-04-15T12:00", "2025-04-15T12:00")).toBe("1 year ago");
		expect(phrase("2026-04-15T12:00", "2026-04-15T12:00")).toBe("just now");
	});
	it("writes other languages", () => {
		use("UTC");
		expect(relativePhrase(gap("2026-04-15T12:00", "2026-04-12T12:00"), "es")).toBe("hace 3 días");
		expect(relativePhrase(gap("2026-04-15T12:00", "2026-04-18T12:00"), "de")).toBe("in 3 Tagen");
	});
	it("says tomorrow only for the next calendar day", () => {
		use("UTC");
		// 26 hours ahead of 23:00 on Monday is Wednesday.
		expect(dayWord(calendarDays(new Date("2026-04-13T23:00"), new Date("2026-04-15T01:00")))).toBe("2 days from today");
		expect(dayWord(calendarDays(new Date("2026-04-13T23:50"), new Date("2026-04-14T00:10")))).toBe("tomorrow");
		expect(dayWord(calendarDays(new Date("2026-04-13T00:10"), new Date("2026-04-12T23:50")))).toBe("yesterday");
	});
	it("fills a datetime input in local time", () => {
		use("Asia/Kolkata");
		expect(localInputValue(new Date("2026-04-15T12:00:00Z"))).toBe("2026-04-15T17:30");
	});
});
