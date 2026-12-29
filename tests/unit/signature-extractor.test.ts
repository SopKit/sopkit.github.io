import { describe, expect, test } from "bun:test";
import { boxMean } from "../../src/lib/image/even-light";
import { liftInk, withMargin } from "../../src/lib/image/signature-ink";

/** Paper that falls from brightness 210 to 110 across the page, with a blue stroke and one dust speck. */
function shadedPage(width = 300, height = 200) {
	const data = new Uint8ClampedArray(width * height * 4);
	for (let i = 0; i < width * height; i++) {
		const x = i % width;
		const y = Math.floor(i / width);
		const light = 210 - (100 * x) / width;
		const isStroke = x >= 60 && x < 240 && y >= 98 && y < 102;
		const isDust = x === 20 && y === 20;
		data.set(isStroke || isDust ? [30, 45, 120, 255] : [light, light, light * 0.93, 255], i * 4);
	}
	return { width, height, data };
}
const alpha = (page: { width: number; data: Uint8ClampedArray }, x: number, y: number) => page.data[(y * page.width + x) * 4 + 3];

describe("lifting ink", () => {
	test("grey, unevenly lit paper goes and the stroke stays", () => {
		const page = shadedPage();
		const box = liftInk(page, { sensitivity: 50, ink: null, clean: true });
		expect(box).toEqual({ x: 60, y: 98, width: 180, height: 4 });
		expect(alpha(page, 5, 5)).toBe(0);
		expect(alpha(page, 295, 195)).toBe(0);
		expect(alpha(page, 150, 100)).toBe(255);
		expect([...page.data.slice((100 * 300 + 150) * 4, (100 * 300 + 150) * 4 + 3)]).toEqual([30, 45, 120]);
	});
	test("specks are dropped only when asked", () => {
		const clean = shadedPage();
		liftInk(clean, { sensitivity: 50, ink: null, clean: true });
		expect(alpha(clean, 20, 20)).toBe(0);
		const raw = shadedPage();
		liftInk(raw, { sensitivity: 50, ink: null, clean: false });
		expect(alpha(raw, 20, 20)).toBe(255);
	});
	test("a fixed ink colour replaces the pen's", () => {
		const page = shadedPage();
		liftInk(page, { sensitivity: 50, ink: [17, 17, 17], clean: true });
		expect(page.data[(100 * 300 + 150) * 4 + 2]).toBe(17);
	});
	test("a blank page has no ink", () => {
		const data = new Uint8ClampedArray(100 * 100 * 4).fill(240);
		expect(liftInk({ width: 100, height: 100, data }, { sensitivity: 50, ink: null, clean: true })).toBeNull();
	});
	test("the margin stops at the edge of the picture", () => {
		expect(withMargin({ x: 2, y: 50, width: 100, height: 20 }, 5, 104, 200)).toEqual({ x: 0, y: 45, width: 104, height: 30 });
	});
});

test("local average matches a hand count", () => {
	// 3 × 3 grid of 1 to 9, radius 1: the corner sees 1, 2, 4, 5 and the middle sees all nine.
	const mean = boxMean(Float32Array.from([1, 2, 3, 4, 5, 6, 7, 8, 9]), 3, 3, 1);
	expect(mean[0]).toBe(3);
	expect(mean[4]).toBe(5);
	expect(mean[5]).toBe(5.5);
	expect(mean[8]).toBe(7);
});
