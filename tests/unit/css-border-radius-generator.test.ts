import { describe, expect, test } from "bun:test";
import { borderRadiusValue, overlapFactor, RADIUS_PRESETS, tailwindRadius, type Corners } from "../../src/lib/css/border-radius";

const corners = (h: number[], v = h) => h.map((value, index) => ({ h: value, v: v[index] })) as Corners;

describe("border-radius value", () => {
	test("uses the shortest equivalent list", () => {
		expect(borderRadiusValue(corners([12, 12, 12, 12]), "px")).toBe("12px");
		expect(borderRadiusValue(corners([10, 20, 10, 20]), "px")).toBe("10px 20px");
		expect(borderRadiusValue(corners([10, 20, 30, 20]), "px")).toBe("10px 20px 30px");
		expect(borderRadiusValue(corners([10, 20, 30, 40]), "px")).toBe("10px 20px 30px 40px");
		expect(borderRadiusValue(corners([0, 0, 0, 0]), "%")).toBe("0");
	});
	test("writes horizontal / vertical radii when they differ", () => {
		expect(borderRadiusValue(corners([50, 50, 50, 50], [60, 60, 40, 40]), "%")).toBe("50% / 60% 60% 40% 40%");
		expect(tailwindRadius("50% / 60% 60% 40% 40%")).toBe("rounded-[50%/60%_60%_40%_40%]");
	});
	test("overlap factor follows f = min(L / S) from the CSS specification", () => {
		// Two 100 px corners on a 150 px side: 150 / 200.
		expect(overlapFactor(corners([100, 100, 100, 100]), "px", 300, 150)).toBeCloseTo(0.75, 9);
		// The 9999 px pill on an 80 px high button ends up at 40 px.
		expect(9999 * overlapFactor(corners([9999, 9999, 9999, 9999]), "px", 240, 80)).toBeCloseTo(40, 9);
		expect(overlapFactor(corners([50, 50, 50, 50]), "%", 240, 80)).toBe(1);
		expect(overlapFactor(corners([1, 1, 1, 1]), "rem", 240, 80)).toBe(1);
	});
	test("no percentage preset is changed by the browser", () => {
		for (const { corners: preset, unit, width, height } of RADIUS_PRESETS) {
			if (unit === "%") expect(overlapFactor(preset, unit, width, height)).toBe(1);
		}
	});
});
