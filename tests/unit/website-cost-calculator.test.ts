import { describe, expect, test } from "bun:test";
import { websiteCost } from "@/lib/business/website-cost";

describe("website cost", () => {
	test("hours times rate, with and without reserve", () => {
		const c = websiteCost({ pages: 5, hoursPerPage: 3, items: [{ hours: 16, on: true }, { hours: 8, on: true }, { hours: 10, on: true }, { hours: 40, on: false }], rate: 40, reservePercent: 20, yearlyFees: 150, upkeepHours: 1 });
		expect(c).toMatchObject({ pageHours: 15, itemHours: 34, low: 1960, yearly: 630 });
		expect(c.high).toBeCloseTo(2352, 8);
		expect(c.firstYear).toBeCloseTo(2982, 8);
	});
});
