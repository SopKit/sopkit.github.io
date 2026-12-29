import { describe, expect, test } from "bun:test";
import { edgeColor, fromHex, removeColor, toHex } from "../../src/lib/image/color-key";
import { refineMatte } from "../../src/lib/image/person-matte";

type Rgb = [number, number, number];

/** A white square with a blue ring on it, so there is white outside and white inside the ring. */
function ring(side = 41, back: Rgb = [255, 255, 255], front: Rgb = [20, 40, 200]) {
	const data = new Uint8ClampedArray(side * side * 4);
	const middle = (side - 1) / 2;
	for (let i = 0; i < side * side; i++) {
		const away = Math.hypot((i % side) - middle, Math.floor(i / side) - middle);
		data.set([...(away > 6 && away < 14 ? front : back), 255], i * 4);
	}
	return { width: side, height: side, data };
}
const alphaAt = (picture: { width: number; data: Uint8ClampedArray }, x: number, y: number) => picture.data[(y * picture.width + x) * 4 + 3];
const options = { key: [255, 255, 255] as Rgb, tolerance: 12, softness: 8 };

describe("removing a plain colour", () => {
	test("joined to the edge keeps the white inside the ring", () => {
		const picture = ring();
		removeColor(picture, { ...options, joined: true });
		expect(alphaAt(picture, 0, 0)).toBe(0);
		expect(alphaAt(picture, 20, 20)).toBe(255);
		expect(alphaAt(picture, 20, 10)).toBe(255);
	});
	test("everywhere clears the inside as well, and reports the cleared share", () => {
		const picture = ring();
		const share = removeColor(picture, { ...options, joined: false });
		expect(alphaAt(picture, 20, 20)).toBe(0);
		const clear = Array.from({ length: 41 * 41 }, (_, i) => picture.data[i * 4 + 3]).filter((a) => a === 0).length;
		expect(share).toBeCloseTo(clear / (41 * 41), 10);
	});
	test("an edge pixel that is half shape, half white becomes half transparent in the shape's colour", () => {
		const data = new Uint8ClampedArray(7 * 7 * 4);
		for (let i = 0; i < 49; i++) {
			const x = i % 7;
			data.set([...(x < 3 ? [255, 255, 255] : x === 3 ? [128, 128, 255] : [0, 0, 255]), 255], i * 4);
		}
		removeColor({ width: 7, height: 7, data }, { ...options, joined: true });
		const at = (3 * 7 + 3) * 4;
		expect(data[at + 3]).toBeGreaterThan(120);
		expect(data[at + 3]).toBeLessThan(135);
		expect(data[at]).toBeLessThan(6);
		expect(data[at + 2]).toBe(255);
	});
	test("already transparent pixels stay transparent", () => {
		const picture = ring();
		picture.data[(20 * 41 + 10) * 4 + 3] = 0;
		removeColor(picture, { ...options, joined: true });
		expect(alphaAt(picture, 10, 20)).toBe(0);
	});
	test("reads the backdrop colour from the edge", () => {
		expect(edgeColor(ring(41, [70, 130, 200]))).toEqual({ color: [70, 130, 200], even: 1 });
	});
	test("hex colours", () => {
		expect(fromHex("#0a7")).toEqual([0, 170, 119]);
		expect(fromHex("ff8000")).toEqual([255, 128, 0]);
		expect(fromHex("red")).toBeNull();
		expect(toHex([255, 128, 0])).toBe("#ff8000");
	});
});

describe("sharpening a person mask", () => {
	test("moves a blurred mask edge onto the edge in the photo", () => {
		const width = 60;
		const height = 20;
		const data = new Uint8ClampedArray(width * height * 4);
		const mask = new Float32Array(width * height);
		for (let i = 0; i < mask.length; i++) {
			const x = i % width;
			data.set(x < 30 ? [230, 230, 230, 255] : [40, 40, 40, 255], i * 4);
			mask[i] = Math.min(1, Math.max(0, (x - 22) / 16));
		}
		const refined = refineMatte({ width, height, data }, mask, 8);
		const row = 10 * width;
		// The mask itself says 0.44 at x = 29 and 0.5 at x = 30: no edge at all.
		expect(refined[row + 30] - refined[row + 29]).toBeGreaterThan(0.45);
		expect(refined[row + 5]).toBe(0);
		expect(refined[row + 55]).toBe(1);
	});
});
