import { describe, expect, it } from "bun:test";
import { parseDate } from "@/lib/datetime/calendar";
import { calendarGap, gapText } from "@/lib/datetime/date-gap";

const day = (iso: string) => parseDate(iso)!;
const gap = (a: string, b: string) => gapText(calendarGap(day(a), day(b)));

describe("date difference", () => {
	it("counts whole months first, then days", () => {
		expect(gap("2026-01-15", "2026-11-15")).toBe("10 months");
		expect(day("2026-11-15") - day("2026-01-15")).toBe(304);
		expect(gap("2024-01-01", "2025-01-01")).toBe("1 year");
		expect(day("2025-01-01") - day("2024-01-01")).toBe(366);
	});
	it("handles the end of a month", () => {
		expect(gap("2026-01-31", "2026-02-28")).toBe("1 month");
		expect(gap("2026-01-31", "2026-03-01")).toBe("1 month, 1 day");
		expect(gap("2026-01-31", "2026-03-31")).toBe("2 months");
		expect(gap("2026-03-31", "2026-05-01")).toBe("1 month, 1 day");
		expect(gap("2024-02-29", "2025-02-28")).toBe("1 year");
	});
	it("treats a century that is not a leap year correctly", () => {
		expect(day("2100-03-01") - day("2100-02-28")).toBe(1);
		expect(day("2000-03-01") - day("2000-02-28")).toBe(2);
	});
	it("measures a full month when the last day is counted too", () => {
		// 1 to 31 March, both counted, is the same as 1 March to 1 April.
		expect(gap("2026-03-01", "2026-04-01")).toBe("1 month");
	});
	it("says 0 days for one date", () => expect(gap("2026-05-05", "2026-05-05")).toBe("0 days"));
});
