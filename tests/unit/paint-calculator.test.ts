import { describe, expect, it } from "bun:test";
import { estimatePaint } from "@/lib/calculators/paint";

const room = { length: 12, width: 12, height: 9, includeCeiling: false, doors: 1, doorArea: 20, windows: 2, windowArea: 15, coats: 2, coverage: 350, canSize: 1 };

describe("paint", () => {
	it("works out a 12 by 12 ft room", () => {
		// 48 ft around × 9 = 432, less 50 = 382; two coats 764 / 350 = 2.183 gallons.
		const r = estimatePaint(room);
		expect(r.walls).toBe(432);
		expect(r.area).toBe(382);
		expect(r.volume).toBeCloseTo(2.183, 3);
		expect(r.cans).toBe(3);
	});
	it("adds the ceiling", () => {
		expect(estimatePaint({ ...room, includeCeiling: true }).area).toBe(526);
	});
	it("never goes below zero wall", () => {
		expect(estimatePaint({ ...room, doors: 100 }).area).toBe(0);
	});
});
