import { describe, expect, it } from "bun:test";
import { mifflinStJeor, planDeficit } from "@/lib/health/body-metrics";

describe("calorie deficit", () => {
	it("takes the deficit from maintenance", () => {
		// 750 + 1112.5 - 140 + 5 = 1727.5; x 1.375 = 2375.3; - 500 = 1875.
		const tdee = mifflinStJeor("male", 75, 178, 28) * 1.375;
		expect(planDeficit("male", tdee, 500)).toEqual({ target: 1875, deficit: 500, raisedToFloor: false, noRoom: false });
	});
	it("stops at the minimum and says how much deficit is left", () => {
		expect(planDeficit("female", 1550, 500)).toEqual({ target: 1200, deficit: 350, raisedToFloor: true, noRoom: false });
		expect(planDeficit("male", 1800, 750)).toMatchObject({ target: 1500, deficit: 300, raisedToFloor: true });
	});
	it("never offers a target above what the person burns", () => {
		expect(planDeficit("female", 1150, 500)).toEqual({ target: 1150, deficit: 0, raisedToFloor: false, noRoom: true });
	});
	it("never goes under the minimum for anyone with room for a deficit", () => {
		for (let m = 1201; m < 4000; m += 37) for (const d of [250, 500, 750]) expect(planDeficit("female", m, d).target).toBeGreaterThanOrEqual(1200);
	});
});
