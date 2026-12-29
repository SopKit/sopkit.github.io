import { describe, expect, test } from "bun:test";
import { sobelEdges } from "../../src/lib/image/pixel-math";

const image = (width: number, height: number, light: (x: number, y: number) => number) => {
	const data = new Uint8ClampedArray(width * height * 4);
	for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) data.set([light(x, y), light(x, y), light(x, y), 255], (y * width + x) * 4);
	return { data, width, height };
};
const red = ({ data, width }: { data: Uint8ClampedArray; width: number }, x: number, y: number) => data[(y * width + x) * 4];

describe("Sobel edge detection", () => {
	test("a black-to-white step gives 255 on both sides and nothing elsewhere", () => {
		const picture = image(8, 5, (x) => (x < 4 ? 0 : 255));
		sobelEdges(picture);
		for (let y = 0; y < 5; y++) expect(Array.from({ length: 8 }, (_, x) => red(picture, x, y))).toEqual([0, 0, 0, 255, 255, 0, 0, 0]);
	});
	test("no false line at the picture border", () => {
		// Left side white, right side black: a kernel that wraps to the next row would light up columns 0 and 7.
		const picture = image(8, 5, (x) => 255 - x * 30);
		sobelEdges(picture);
		expect(red(picture, 0, 2)).toBeLessThanOrEqual(30);
		expect(red(picture, 7, 2)).toBeLessThanOrEqual(30);
		// A ramp of 30 levels a pixel: (4 x 60) / 4.
		expect(red(picture, 3, 2)).toBe(60);
	});
	test("threshold, strength and styles", () => {
		const weak = image(8, 5, (x) => 100 + x * 5);
		sobelEdges(weak, { threshold: 11 });
		expect(red(weak, 3, 2)).toBe(0);
		const strong = image(8, 5, (x) => 100 + x * 5);
		sobelEdges(strong, { strength: 3, style: "black-on-white" });
		expect(red(strong, 3, 2)).toBe(255 - 30);
		const clear = image(8, 5, (x) => (x < 4 ? 0 : 255));
		sobelEdges(clear, { style: "transparent" });
		expect(clear.data[3]).toBe(0);
		expect(clear.data[3 * 4 + 3]).toBe(255);
	});
});
