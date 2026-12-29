import { describe, expect, test } from "bun:test";
import { addGst, removeGst } from "../../src/lib/calculators/gst";

describe("GST", () => {
	test("adds tax", () => {
		expect(addGst(2500, 18, "intra")).toEqual({ base: 2500, half: 225, igst: 0, tax: 450, total: 2950 });
		expect(addGst(12000, 5, "inter")).toEqual({ base: 12000, half: 0, igst: 600, tax: 600, total: 12600 });
		expect(addGst(1000, 40, "intra").total).toBe(1400);
	});
	test("takes tax out of an inclusive price", () => {
		expect(removeGst(1180, 18, "intra")).toEqual({ base: 1000, half: 90, igst: 0, tax: 180, total: 1180 });
		expect(removeGst(999, 18, "inter")).toEqual({ base: 846.61, half: 0, igst: 152.39, tax: 152.39, total: 999 });
	});
	test("parts always add up to the paisa", () => {
		for (const rate of [0.25, 3, 5, 12, 18, 28, 40])
			for (let paise = 1; paise < 60000; paise += 379) {
				for (const supply of ["intra", "inter"] as const)
					for (const r of [addGst(paise / 100, rate, supply), removeGst(paise / 100, rate, supply)]) {
						expect(Math.round(r.base * 100) + Math.round(r.half * 100) * 2 + Math.round(r.igst * 100)).toBe(Math.round(r.total * 100));
					}
			}
	});
	test("0% changes nothing", () => {
		expect(removeGst(500, 0, "intra")).toEqual({ base: 500, half: 0, igst: 0, tax: 0, total: 500 });
	});
});
