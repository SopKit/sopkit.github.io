import { describe, expect, test } from "bun:test";
import { estimateEarnings, parseAmount, rpmFromCpm, viewsForGoal } from "@/lib/youtube/earnings";

describe("youtube-money-calculator", () => {
	test("reads the ways people write a number of views", () => {
		expect(parseAmount("10,000")).toBe(10_000);
		expect(parseAmount("250k")).toBe(250_000);
		expect(parseAmount("1.5M")).toBe(1_500_000);
		expect(parseAmount("1 000 000")).toBe(1_000_000);
		for (const wrong of ["", "ten", "-5", "1e9", "5x"]) expect(parseAmount(wrong)).toBeNull();
	});
	test("RPM is money for 1,000 views", () => {
		// 100,000 views are 100 thousands: 100 to 500 a month, 1,200 to 6,000 a year.
		const result = estimateEarnings(100_000, "month", { low: 1, high: 5 });
		expect(result.perMonth).toEqual({ low: 100, high: 500 });
		expect(result.perYear).toEqual({ low: 1200, high: 6000 });
		expect(result.perDay?.low).toBeCloseTo(3.2877, 4);
	});
	test("a daily figure uses 365 days", () => {
		const result = estimateEarnings(1000, "day", { low: 2, high: 2 });
		expect(result.perDay).toEqual({ low: 2, high: 2 });
		expect(result.perYear).toEqual({ low: 730, high: 730 });
		expect(result.perMonth?.low).toBeCloseTo(60.8333, 4);
	});
	test("one video has one amount", () => {
		// AIR Media-Tech: a median RPM of $2.30 is about $2,300 for a million views.
		const result = estimateEarnings(1_000_000, "once", { low: 2.3, high: 2.3 });
		expect(result.once?.low).toBeCloseTo(2300, 6);
		expect(result.perMonth).toBeNull();
	});
	test("CPM becomes RPM after the 45% and the views without ads", () => {
		// $10 for 1,000 plays with an ad, half of all views: 10 x 0.5 x 0.55.
		expect(rpmFromCpm(10, 50)).toBeCloseTo(2.75, 10);
		expect(rpmFromCpm(10, 0)).toBe(0);
	});
	test("views for a goal, and none at an RPM of zero", () => {
		expect(viewsForGoal(500, { low: 1, high: 5 })).toEqual({ low: 100_000, high: 500_000 });
		expect(viewsForGoal(500, { low: 0, high: 5 })).toBeNull();
	});
});
