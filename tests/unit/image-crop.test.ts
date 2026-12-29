import { describe, expect, test } from "bun:test";
import { boxBetween, cleanSize, largestBox, mirror, mirrorBox, moveBox, parseRatio, resizeBox, snapBox, turnBox, turnBy, turnedSize, UPRIGHT, wholeBox } from "../../src/lib/image/crop-box";

const photo = { width: 1200, height: 900 };

describe("crop frame", () => {
	test("the largest frame of a shape is centred", () => {
		expect(largestBox(wholeBox(photo), 1)).toEqual({ x: 150, y: 0, width: 900, height: 900 });
		// 16:9 on 1200 px is 675 px high, so (900 − 675) / 2 = 112.5 is left above.
		expect(largestBox(wholeBox(photo), 16 / 9)).toEqual({ x: 0, y: 112.5, width: 1200, height: 675 });
	});
	test("moving stops at the edges", () => {
		const box = { x: 100, y: 100, width: 400, height: 300 };
		expect(moveBox(box, -500, 20, photo)).toEqual({ ...box, x: 0, y: 120 });
		expect(moveBox(box, 9999, 9999, photo)).toEqual({ ...box, x: 800, y: 600 });
	});
	test("a corner moves while the opposite corner stays", () => {
		const box = { x: 100, y: 100, width: 400, height: 300 };
		expect(resizeBox(box, "nw", 50, 30, photo)).toEqual({ x: 150, y: 130, width: 350, height: 270 });
		expect(resizeBox(box, "se", 9999, 9999, photo)).toEqual({ x: 100, y: 100, width: 1100, height: 800 });
		// Dragged past the other side it stops at one pixel instead of turning over.
		expect(resizeBox(box, "e", -9999, 0, photo)).toEqual({ x: 100, y: 100, width: 1, height: 300 });
	});
	test("a fixed shape is kept while resizing and at the edge", () => {
		const box = { x: 300, y: 200, width: 400, height: 400 };
		const grown = resizeBox(box, "se", 100, 20, photo, 1);
		expect(grown).toEqual({ x: 300, y: 200, width: 500, height: 500 });
		// 900 − 200 = 700 px of room below, so a square cannot get larger than that.
		expect(resizeBox(box, "se", 9999, 9999, photo, 1)).toEqual({ x: 300, y: 200, width: 700, height: 700 });
		// An edge handle grows evenly around the middle: centre y = 400, so 2 × 400 = 800 at most.
		expect(resizeBox(box, "e", 9999, 0, photo, 1)).toEqual({ x: 300, y: 0, width: 800, height: 800 });
		expect(resizeBox(box, "nw", -100, 0, photo, 1)).toEqual({ x: 200, y: 100, width: 500, height: 500 });
	});
	test("whole pixels inside the picture", () => {
		expect(snapBox({ x: 1199.6, y: -4, width: 0.2, height: 2000 }, photo)).toEqual({ x: 1199, y: 0, width: 1, height: 900 });
	});
	test("a drag in any direction gives the same area", () => {
		const area = { x: 50, y: 60, width: 100, height: 200 };
		expect(boxBetween({ x: 150, y: 260 }, { x: 50, y: 60 }, photo)).toEqual(area);
		expect(boxBetween({ x: 50, y: 60 }, { x: 150, y: 260 }, photo)).toEqual(area);
		expect(boxBetween({ x: 1100, y: 800 }, { x: 5000, y: 5000 }, photo)).toEqual({ x: 1100, y: 800, width: 100, height: 100 });
	});
	test("reads ratios", () => {
		expect(parseRatio("4:5")).toBe(0.8);
		expect(parseRatio("1.91:1")).toBe(1.91);
		expect(parseRatio(" 7 x 5 ")).toBe(1.4);
		for (const wrong of ["", "0:5", "4:0", "a:b", "4:5:6", "-4:5"]) expect(parseRatio(wrong)).toBeNull();
	});
});

describe("turning", () => {
	test("quarter turns swap the sides exactly", () => {
		expect(turnedSize(photo, 90)).toEqual({ width: 900, height: 1200 });
		expect(turnedSize(photo, -270)).toEqual({ width: 900, height: 1200 });
		expect(turnedSize(photo, 180)).toEqual(photo);
		expect(cleanSize(photo, 90)).toEqual({ width: 900, height: 1200 });
		expect(cleanSize(photo, 0)).toEqual(photo);
	});
	test("a square turned by 45 degrees", () => {
		// Side 1000: the outline is 1000 × √2 = 1414 wide, the largest upright square inside is 1000 / √2 = 707.
		expect(turnedSize({ width: 1000, height: 1000 }, 45)).toEqual({ width: 1414, height: 1414 });
		expect(cleanSize({ width: 1000, height: 1000 }, 45)).toEqual({ width: 707, height: 707 });
	});
	test("no corner of the clean rectangle leaves the turned picture", () => {
		for (const size of [photo, { width: 400, height: 2000 }, { width: 3000, height: 300 }]) {
			for (const degrees of [1, 5, 12, 30, 44, 60, 89, 135, -7]) {
				const inner = cleanSize(size, degrees);
				const back = (-degrees * Math.PI) / 180;
				for (const [sx, sy] of [[1, 1], [1, -1]]) {
					const x = (inner.width / 2) * sx;
					const y = (inner.height / 2) * sy;
					expect(Math.abs(x * Math.cos(back) - y * Math.sin(back))).toBeLessThanOrEqual(size.width / 2 + 1e-6);
					expect(Math.abs(x * Math.sin(back) + y * Math.cos(back))).toBeLessThanOrEqual(size.height / 2 + 1e-6);
				}
			}
		}
	});
	test("the frame stays on the same part of the picture", () => {
		const box = { x: 100, y: 50, width: 300, height: 200 };
		// A quarter turn to the right: what was 50 px from the top is now 50 px from the right of a 900 px wide picture.
		expect(turnBox(box, photo)).toEqual({ x: 650, y: 100, width: 200, height: 300 });
		const four = [900, 1200, 900, 1200].reduce(
			(now, _, i) => turnBox(now, i % 2 ? { width: 900, height: 1200 } : photo),
			box,
		);
		expect(four).toEqual(box);
		expect(mirrorBox(box, photo, "x")).toEqual({ ...box, x: 800 });
		expect(mirrorBox(box, photo, "y")).toEqual({ ...box, y: 650 });
	});
	test("mirroring follows what is on screen", () => {
		expect(mirror(UPRIGHT, "x")).toMatchObject({ flipX: true, flipY: false });
		expect(mirror(turnBy(UPRIGHT, 1), "x")).toMatchObject({ turns: 1, flipX: false, flipY: true });
		expect(mirror({ ...UPRIGHT, angle: 3 }, "y")).toMatchObject({ flipY: true, angle: -3 });
		expect(turnBy(UPRIGHT, -1).turns).toBe(3);
	});
});
