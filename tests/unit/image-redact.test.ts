import { describe, expect, test } from "bun:test";
import { hidePixels, mosaic, startingBlock } from "../../src/lib/image/hide-area";

const picture = (width: number, height: number, at: (x: number, y: number) => number[]) =>
	new Uint8ClampedArray(Array.from({ length: width * height }, (_, i) => at(i % width, Math.floor(i / width))).flat());

describe("hiding an area", () => {
	test("solid color leaves nothing of the old pixels, transparency included", () => {
		const data = picture(8, 8, (x, y) => [x * 30, y * 30, 200, x * 32]);
		hidePixels(data, 8, 8, "solid", 12, [17, 34, 51]);
		for (let i = 0; i < data.length; i += 4) expect([...data.slice(i, i + 4)]).toEqual([17, 34, 51, 255]);
	});
	test("each square is the average of its pixels", () => {
		// Left square holds 0..3 columns: values 0, 40, 80, 120, average 60. Right: 160..280 clamped at 255: (160 + 200 + 240 + 255) / 4 = 213.75.
		const data = picture(8, 4, (x) => [x * 40, x * 40, x * 40, 255]);
		mosaic(data, 8, 4, 4);
		expect(data[0]).toBe(60);
		expect(data[3 * 4]).toBe(60);
		expect(data[4 * 4]).toBe(214);
		expect(new Set(Array.from({ length: 32 }, (_, i) => data[i * 4])).size).toBe(2);
	});
	test("two pictures with the same averages give the same result", () => {
		const stripes = picture(12, 12, (x) => (x % 2 ? [255, 255, 255, 255] : [0, 0, 0, 255]));
		const rows = picture(12, 12, (_, y) => (y % 2 ? [255, 255, 255, 255] : [0, 0, 0, 255]));
		for (const method of ["pixelate", "blur"] as const) {
			const a = stripes.slice();
			const b = rows.slice();
			hidePixels(a, 12, 12, method, 4, [0, 0, 0]);
			hidePixels(b, 12, 12, method, 4, [0, 0, 0]);
			expect(a).toEqual(b);
		}
	});
	test("cut-off squares at the right and bottom are averaged too", () => {
		const data = picture(5, 5, (x, y) => [x === 4 && y === 4 ? 100 : 0, 0, 0, 255]);
		mosaic(data, 5, 5, 4);
		expect(data[(4 * 5 + 4) * 4]).toBe(100);
		expect(data[0]).toBe(0);
	});
	test("the first square size follows the picture", () => {
		expect(startingBlock(1200, 900)).toBe(23);
		expect(startingBlock(60, 60)).toBe(4);
		expect(startingBlock(20000, 20000)).toBe(200);
	});
});
