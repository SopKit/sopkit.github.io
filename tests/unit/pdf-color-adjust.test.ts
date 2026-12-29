import { describe, expect, test } from "bun:test";
import { adjustPixels } from "@/lib/pdf/page-colors";

const gray = (values: number[], effect: string, brightness: number, contrast: number) => {
	const data = new Uint8ClampedArray(values.flatMap((v) => [v, v, v, 255]));
	adjustPixels(data, effect, brightness, contrast);
	return values.map((_, i) => data[i * 4]);
};

describe("page colors", () => {
	test("inverting is 255 minus each channel and leaves opacity alone", () => {
		const data = new Uint8ClampedArray([204, 26, 0, 255]);
		adjustPixels(data, "Invert colors", 1, 1);
		expect([...data]).toEqual([51, 229, 255, 255]);
	});
	test("brightness 80% and contrast 200%, worked by hand", () => {
		// 120: 120 x 0.8 = 96, (96 - 127.5) x 2 + 127.5 = 64.5. 170 gives 144.5, 215 gives 216.5, white stays white.
		const out = gray([60, 120, 170, 215, 255], "Brightness and contrast", 0.8, 2);
		expect(out[0]).toBe(0);
		expect(Math.abs(out[1] - 64.5)).toBeLessThanOrEqual(0.5);
		expect(Math.abs(out[2] - 144.5)).toBeLessThanOrEqual(0.5);
		expect(Math.abs(out[3] - 216.5)).toBeLessThanOrEqual(0.5);
		expect(out[4]).toBe(255);
	});
	test("100% and 100% change nothing", () => {
		expect(gray([0, 77, 200, 255], "Brightness and contrast", 1, 1)).toEqual([0, 77, 200, 255]);
	});
});
