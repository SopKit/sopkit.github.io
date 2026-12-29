import { describe, expect, it } from "bun:test";
import { betweenClocks, betweenMoments, clock, clock12, clock24, decimalHours, isoDuration, parseTimeOfDay, words } from "@/lib/datetime/duration";

const t = (s: string) => parseTimeOfDay(s) as number;

describe("between two clock times", () => {
	it("same day and past midnight", () => {
		expect(betweenClocks(t("09:15"), t("17:45"))).toEqual({ seconds: 8.5 * 3600, nextDay: false });
		expect(betweenClocks(t("22:00"), t("06:30"))).toEqual({ seconds: 8.5 * 3600, nextDay: true });
		expect(betweenClocks(t("09:00"), t("09:00"))).toEqual({ seconds: 0, nextDay: false });
	});
	it("reads and writes clock times", () => {
		expect(parseTimeOfDay("24:00")).toBeNull();
		expect(parseTimeOfDay("")).toBeNull();
		expect([0, 43200, 46800, 86340].map(clock12)).toEqual(["12:00 am", "12:00 pm", "1:00 pm", "11:59 pm"]);
		expect(clock24(t("07:05"))).toBe("07:05");
	});
});

describe("between two dates and times", () => {
	const zone = process.env.TZ;
	const inZone = (tz: string, run: () => void) => {
		process.env.TZ = tz;
		try {
			run();
		} finally {
			process.env.TZ = zone;
			if (zone === undefined) delete process.env.TZ;
		}
	};
	it("counts the hour that daylight saving removes or repeats", () => {
		inZone("America/New_York", () => {
			// Clocks go forward at 02:00 on 8 March 2026 and back at 02:00 on 1 November 2026.
			expect(betweenMoments("2026-03-07T12:00", "2026-03-08T12:00")).toEqual({ seconds: 23 * 3600, clockChange: 3600 });
			expect(betweenMoments("2026-10-31T12:00", "2026-11-01T12:00")).toEqual({ seconds: 25 * 3600, clockChange: -3600 });
			expect(betweenMoments("2026-06-01T12:00", "2026-06-02T12:00")).toEqual({ seconds: 24 * 3600, clockChange: 0 });
		});
	});
	it("has no change in India, and handles reversed and empty input", () => {
		inZone("Asia/Kolkata", () => {
			expect(betweenMoments("2026-03-07T12:00", "2026-03-08T12:00")).toEqual({ seconds: 86400, clockChange: 0 });
			expect(betweenMoments("2026-03-08T12:00", "2026-03-07T12:00")?.seconds).toBe(-86400);
		});
		expect(betweenMoments("", "2026-03-08T12:00")).toBeNull();
	});
});

describe("writing a duration", () => {
	it("uses every form", () => {
		const s = 27 * 3600 + 5 * 60 + 9;
		expect(clock(s)).toBe("27:05:09");
		expect(words(s)).toBe("27 h 5 min 9 s");
		expect(isoDuration(s)).toBe("PT27H5M9S");
		expect(decimalHours(7.75 * 3600)).toBe("7.75");
		expect(decimalHours(100 * 60)).toBe("1.67");
	});
	it("handles zero, negative and fractional seconds", () => {
		expect([clock(0), words(0), isoDuration(0)]).toEqual(["0:00:00", "0 min", "PT0S"]);
		expect([clock(-90), words(-90), isoDuration(-90)]).toEqual(["-0:01:30", "-1 min 30 s", "-PT1M30S"]);
		expect([clock(61.25), isoDuration(61.25)]).toEqual(["0:01:01.25", "PT1M1.25S"]);
		expect(isoDuration(0.1 + 0.2)).toBe("PT0.3S");
	});
});
