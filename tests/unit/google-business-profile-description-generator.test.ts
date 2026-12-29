import { describe, expect, test } from "bun:test";
import { buildProfile, checkProfile } from "../../src/lib/writers/business-profile";
import { findGaps } from "../../src/lib/writers/draft";

const base = { name: "Rana Cycles", kind: "bicycle repair shop", area: "Kothrud", since: "2011", services: "same-day puncture repair, gear tuning, wheel building", customers: "commuters, school children", difference: "we lend you a bike while yours is in the shop", history: "", practical: "" };

describe("description", () => {
	test("joins the facts into plain sentences", () => {
		expect(buildProfile(base)).toBe(
			"Rana Cycles is a bicycle repair shop in Kothrud, open since 2011. We offer same-day puncture repair, gear tuning and wheel building for commuters and school children. We lend you a bike while yours is in the shop.",
		);
	});
	test("a year that is not a year is left out, empty names are marked", () => {
		const text = buildProfile({ ...base, name: "", kind: "", since: "long ago" });
		expect(text).not.toContain("since");
		expect(findGaps(text)).toEqual(["[business name]", "[kind of business]"]);
	});
});

describe("Google's rules", () => {
	const ok = buildProfile(base) + " Walk in any day from nine to seven, or message us first for a wheel build.";
	test("clean text passes", () => expect(checkProfile(ok)).toEqual([]));
	test("links, prices, phone numbers and empty claims are caught", () => {
		expect(checkProfile(`${ok} Visit ranacycles.com`)[0]).toContain("web address");
		expect(checkProfile(`${ok} Everything on sale, -50%`)[0]).toContain("prices");
		expect(checkProfile(`${ok} Best bagels in town for $5!`)).toHaveLength(2);
		expect(checkProfile(`${ok} Call 98765 43210`)[0]).toContain("phone");
		expect(checkProfile(`${ok} BEST SHOP EVER!!`).length).toBeGreaterThanOrEqual(2);
	});
});
