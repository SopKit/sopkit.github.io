import { describe, expect, it } from "bun:test";
import { formatMoment, offsetText, parseMoment, weekDate, zoneOffset } from "@/lib/datetime/iso8601";
import { toDay } from "@/lib/datetime/calendar";

const ms = (text: string, zone = "UTC") => parseMoment(text, zone).ms;
const row = (value: number, zone: string, label: string) => formatMoment(value, zone).find((r) => r.label === label)?.value;

describe("reading", () => {
	it("reads the same moment from every form", () => {
		const noon = 1776254400000; // 20558 days after the epoch, plus 12 hours
		expect(toDay(2026, 4, 15) * 86_400_000 + 12 * 3_600_000).toBe(noon);
		for (const text of ["2026-04-15T12:00:00Z", "2026-04-15T17:30:00+05:30", "2026-04-15 12:00", "20260415T120000Z", "20260415T1200Z", "2026-04-15T07:00-0500", "1776254400", "1776254400000", "Wed, 15 Apr 2026 12:00:00 GMT", "Wed, 15 Apr 2026 17:30:00 +0530", "15 April 2026 12:00"]) {
			expect(ms(text)).toBe(noon);
		}
	});
	it("reads a time without an offset in the chosen zone", () => {
		expect(ms("2026-04-15T17:30", "Asia/Kolkata")).toBe(1776254400000);
		expect(ms("2026-04-15", "Asia/Kolkata")).toBe(1776254400000 - 17.5 * 3600_000);
	});
	it("refuses dates that do not exist instead of rolling over", () => {
		expect(() => ms("2026-02-30")).toThrow("February 2026 has 28 days");
		expect(() => ms("2026-13-01T00:00Z")).toThrow("month");
		expect(() => ms("2026-04-15T25:00Z")).toThrow("time");
		expect(() => ms("2026-04-15T12:00:60Z")).toThrow("Seconds");
		expect(() => ms("03/04/2026")).toThrow("slashes");
		expect(() => ms("tomorrow")).toThrow("cannot read");
		expect(() => ms("")).toThrow("Enter a date");
	});
	it("handles midnight as 24:00, fractions and dates before 1970", () => {
		expect(ms("2026-04-15T24:00Z")).toBe(ms("2026-04-16T00:00Z"));
		expect(ms("2026-04-15T12:00:00.123Z")).toBe(1776254400123);
		expect(ms("1969-12-31T23:59:59Z")).toBe(-1000);
	});
	it("treats clock changes honestly", () => {
		expect(() => ms("2026-03-08T02:30", "America/New_York")).toThrow("did not happen");
		const twice = parseMoment("2026-11-01T01:30", "America/New_York");
		expect(twice.ms).toBe(Date.UTC(2026, 10, 1, 5, 30)); // EDT, the first 01:30
		expect(twice.readAs).toContain("twice");
	});
});

describe("writing", () => {
	it("writes each format", () => {
		const v = 1776254400000;
		expect(row(v, "Asia/Kolkata", "ISO 8601 with offset")).toBe("2026-04-15T17:30:00+05:30");
		expect(row(v, "Asia/Kolkata", "RFC 2822")).toBe("Wed, 15 Apr 2026 17:30:00 +0530");
		expect(row(v, "UTC", "ISO 8601 basic format")).toBe("20260415T120000Z");
		expect(row(v, "UTC", "Ordinal date")).toBe("2026-105"); // 31 + 28 + 31 + 15
		expect(row(v, "UTC", "HTTP date")).toBe(new Date(v).toUTCString());
		expect(row(v + 5, "UTC", "ISO 8601 in UTC")).toBe("2026-04-15T12:00:00.005Z");
	});
	it("matches the browser's own UTC text", () => {
		for (const v of [-1, 0, 951782400000, 1776254400123, -62135596800000]) {
			expect(row(v, "UTC", "ISO 8601 in UTC")).toBe(new Date(v).toISOString().replace(".000Z", "Z"));
		}
	});
	it("numbers ISO weeks, including years that borrow days", () => {
		// Published examples from ISO 8601: these days belong to another week-year.
		const week = (y: number, m: number, d: number) => weekDate(toDay(y, m, d));
		expect(week(2005, 1, 1)).toBe("2004-W53-6");
		expect(week(2005, 1, 2)).toBe("2004-W53-7");
		expect(week(2007, 1, 1)).toBe("2007-W01-1");
		expect(week(2008, 12, 29)).toBe("2009-W01-1");
		expect(week(2010, 1, 3)).toBe("2009-W53-7");
	});
	it("knows zone offsets", () => {
		expect(zoneOffset(Date.UTC(2026, 6, 1), "America/New_York")).toBe(-240);
		expect(zoneOffset(Date.UTC(2026, 0, 1), "America/New_York")).toBe(-300);
		expect(zoneOffset(Date.UTC(2026, 0, 1), "Asia/Kathmandu")).toBe(345);
		expect([330, -345, 0].map((n) => offsetText(n))).toEqual(["+05:30", "-05:45", "+00:00"]);
	});
});
