import { describe, expect, test } from "bun:test";
import { adIncome, pageRpm, viewsForIncome } from "@/lib/calculators/adsense";

describe("AdSense", () => {
	test("Google's page RPM example", () => expect(adIncome(25, 6).month).toBeCloseTo(0.15, 10));
	test("month, year and day fit together", () => {
		const i = adIncome(50000, 4);
		expect([i.month, i.year]).toEqual([200, 2400]);
		expect(i.day * 365).toBeCloseTo(i.year, 8);
	});
	test("clicks give a page RPM", () => expect(pageRpm({ adsPerPage: 3, fillPercent: 90, ctrPercent: 1, cpc: 0.2 })).toBeCloseTo(5.4, 10));
	test("views needed", () => expect([viewsForIncome(100, 4), viewsForIncome(100, 0)]).toEqual([25000, null]));
});
