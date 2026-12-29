import { describe, expect, it } from "bun:test";
import { clickStats, costFrom, cpmFrom, impressionsFrom } from "@/lib/calculators/cpm";

describe("CPM", () => {
	it("solves for each of the three figures", () => {
		expect(cpmFrom(500, 125_000)).toBe(4);
		expect(costFrom(4, 125_000)).toBe(500);
		expect(impressionsFrom(500, 4)).toBe(125_000);
	});
	it("gives click-through rate and cost per click", () => {
		expect(clickStats(500, 125_000, 1_250)).toEqual({ ctrPercent: 1, cpc: 0.4 });
		expect(clickStats(500, 125_000, 0).cpc).toBeNull();
	});
});
