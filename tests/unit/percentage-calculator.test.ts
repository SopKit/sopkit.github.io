import { describe, expect, test } from "bun:test";
import { adjustBy, changeBetween, formatNumber, percentOf, shareOf } from "../../src/lib/calculators/percentage";

describe("percentages", () => {
	test("part, share and change", () => {
		expect(percentOf(18, 2500)).toBe(450);
		expect(percentOf(0.1, 3)).toBe(0.003);
		expect(shareOf(412, 500)).toBe(82.4);
		expect(formatNumber(shareOf(7, 9))).toBe("77.7778");
		expect(changeBetween(40000, 46000)).toBe(15);
		expect(changeBetween(1200, 900)).toBe(-25);
		expect(formatNumber(changeBetween(900, 1200))).toBe("33.3333");
		// From −50 to −25 is a rise, so the sign must not flip.
		expect(changeBetween(-50, -25)).toBe(50);
	});
	test("raising, cutting and undoing", () => {
		const r = adjustBy(850, 15);
		expect(r.increased).toBe(977.5);
		expect(r.decreased).toBe(722.5);
		expect(r.beforeDecrease).toBe(1000);
		expect(formatNumber(r.beforeIncrease)).toBe("739.1304");
		expect(adjustBy(850, 100).beforeDecrease).toBeNull();
	});
	test("small results keep their digits", () => {
		expect(formatNumber(0.00012345)).toBe("0.0001235");
		expect(formatNumber(-0)).toBe("0");
	});
});
