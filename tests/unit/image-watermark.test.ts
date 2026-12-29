import { describe, expect, test } from "bun:test";
import { placeMarks, turnedBounds } from "../../src/lib/image/watermark-layout";

const photo = { width: 1000, height: 800 };
const mark = { width: 200, height: 50 };

describe("watermark placement", () => {
	test("corners keep the margin, measured on the shorter side", () => {
		// 5% of 800 = 40 px, plus half of the mark.
		expect(placeMarks(photo, mark, "bottom-right", 0, 5, 0)).toEqual([{ x: 860, y: 735 }]);
		expect(placeMarks(photo, mark, "top-left", 0, 5, 0)).toEqual([{ x: 140, y: 65 }]);
		expect(placeMarks(photo, mark, "top", 0, 5, 0)).toEqual([{ x: 500, y: 65 }]);
		expect(placeMarks(photo, mark, "center", 30, 5, 0)).toEqual([{ x: 500, y: 400 }]);
	});
	test("a turned mark still stays inside the picture", () => {
		const outer = turnedBounds(mark, 90);
		expect(outer.width).toBeCloseTo(50);
		expect(outer.height).toBeCloseTo(200);
		const [at] = placeMarks(photo, mark, "bottom-right", 90, 5, 0);
		expect(at.x).toBeCloseTo(1000 - 40 - 25);
		expect(at.y).toBeCloseTo(800 - 40 - 100);
	});
	test("tiles reach every part of the picture at any angle", () => {
		for (const degrees of [0, -30, 45, 90]) {
			const marks = placeMarks(photo, mark, "tile", degrees, 5, 50);
			expect(marks.length).toBeGreaterThan(8);
			// Steps are 300 × 150, so no point may be further than half a diagonal of a step from a copy.
			// Points near an edge are left out: the copy closest to them can lie just outside the picture.
			const longest = Math.hypot(300, 150) / 2 + 1;
			for (let x = 150; x <= 850; x += 50) {
				for (let y = 150; y <= 650; y += 50) {
					const nearest = Math.min(...marks.map((m) => Math.hypot(m.x - x, m.y - y)));
					expect(nearest).toBeLessThanOrEqual(longest);
				}
			}
		}
	});
});
