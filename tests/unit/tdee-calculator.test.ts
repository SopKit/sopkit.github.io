import { expect, it } from "bun:test";
import { ACTIVITY_LEVELS, MIN_KCAL, mifflinStJeor } from "@/lib/health/body-metrics";

it("multiplies BMR by the usual factors", () => {
	const bmr = mifflinStJeor("male", 70, 175, 25);
	expect(ACTIVITY_LEVELS.map((l) => Math.round(bmr * l.factor))).toEqual([2009, 2301, 2594, 2887, 3180]);
});

it("uses the published minimum intakes", () => {
	expect(MIN_KCAL).toEqual({ female: 1200, male: 1500 });
});
