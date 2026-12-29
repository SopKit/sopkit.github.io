import { describe, expect, test } from "bun:test";
import { hueRotateMatrix, rotateHueHsl, rotateHueKeepingBrightness } from "../../src/lib/image/pixel-math";

const run = (fn: typeof rotateHueHsl, rgb: number[], angle: number) => {
	const data = new Uint8ClampedArray([...rgb, 77]);
	fn({ data }, angle);
	return Array.from(data);
};

describe("hue shift", () => {
	test("the colour wheel method moves H and keeps S and L", () => {
		expect(run(rotateHueHsl, [255, 0, 0], 120)).toEqual([0, 255, 0, 77]);
		expect(run(rotateHueHsl, [255, 0, 0], -120)).toEqual([0, 0, 255, 77]);
		// #3366cc is hsl(220 60% 50%); 340 degrees at the same S and L is #cc3366.
		expect(run(rotateHueHsl, [0x33, 0x66, 0xcc], 120)).toEqual([0xcc, 0x33, 0x66, 77]);
		// hsl(75 100% 50%) has red 0.75 x 255.
		expect(run(rotateHueHsl, [255, 0, 0], 75)).toEqual([191, 255, 0, 77]);
		expect(run(rotateHueHsl, [90, 90, 90], 200)).toEqual([90, 90, 90, 77]);
		for (const angle of [360, -360, 0]) expect(run(rotateHueHsl, [12, 200, 99], angle)).toEqual([12, 200, 99, 77]);
	});

	test("the brightness method is the CSS hue-rotate() matrix", () => {
		const identity = hueRotateMatrix(0);
		[1, 0, 0, 0, 1, 0, 0, 0, 1].forEach((value, index) => expect(identity[index]).toBeCloseTo(value, 12));
		// At 180 degrees cos is -1 and sin 0: the first row is 0.213 - 0.787, 2 x 0.715, 2 x 0.072.
		const half = hueRotateMatrix(180);
		expect(half[0]).toBeCloseTo(-0.574, 9);
		expect(half[1]).toBeCloseTo(1.43, 9);
		expect(half[2]).toBeCloseTo(0.144, 9);
		// Red at 180 degrees: 255 x (-0.574, 0.426, 0.426).
		expect(run(rotateHueKeepingBrightness, [255, 0, 0], 180)).toEqual([0, 109, 109, 77]);
	});
});
