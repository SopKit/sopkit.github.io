import { describe, expect, it } from "bun:test";
import { aceBand, navyBodyFat } from "@/lib/health/body-metrics";

/** The same method in its original density form (Hodgdon and Beckett, 1984) with Siri's equation, metric. */
const siri = (density: number) => 495 / density - 450;
const metricMan = (h: number, neck: number, waist: number) => siri(1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(h));
const metricWoman = (h: number, neck: number, waist: number, hip: number) => siri(1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.221 * Math.log10(h));

describe("US Navy tape method", () => {
	it("agrees with the density form of the same equations to about half a point", () => {
		for (const [h, neck, waist] of [[175, 38, 80], [178, 40, 96], [185, 42, 110], [168, 36, 88]]) {
			const ours = navyBodyFat({ sex: "male", heightCm: h, neckCm: neck, waistCm: waist, hipCm: 0 }) as number;
			expect(Math.abs(ours - metricMan(h, neck, waist))).toBeLessThan(0.6);
		}
		for (const [h, neck, waist, hip] of [[165, 32, 72, 96], [160, 34, 85, 104], [172, 33, 78, 100]]) {
			const ours = navyBodyFat({ sex: "female", heightCm: h, neckCm: neck, waistCm: waist, hipCm: hip }) as number;
			expect(Math.abs(ours - metricWoman(h, neck, waist, hip))).toBeLessThan(0.6);
		}
	});
	it("has no answer when the waist is not larger than the neck", () => {
		expect(navyBodyFat({ sex: "male", heightCm: 175, neckCm: 40, waistCm: 40, hipCm: 0 })).toBeNull();
	});
});

it("reads the ACE bands by sex", () => {
	expect([1.9, 5.9, 6, 13.9, 14, 18, 25].map((p) => aceBand("male", p)?.name ?? null)).toEqual([null, "Essential fat", "Athletes", "Athletes", "Fitness", "Average", "Obese"]);
	expect([9, 13, 14, 21, 25, 32].map((p) => aceBand("female", p)?.name ?? null)).toEqual([null, "Essential fat", "Athletes", "Fitness", "Average", "Obese"]);
});
