import { describe, expect, it } from "bun:test";
import { comparePixels, shareLabel } from "../../src/lib/image/compare-pixels";

const picture = (width: number, height: number) => {
	const data = new Uint8ClampedArray(width * height * 4);
	for (let i = 0; i < data.length; i += 4) data.set([100, 150, 200, 255], i);
	return data;
};

describe("image comparison", () => {
	it("reports identical pictures", () => {
		expect(comparePixels(picture(4, 3), picture(4, 3), 4)).toEqual({ total: 12, different: 0, largest: 0, box: null });
	});
	it("counts, measures and locates a change", () => {
		const changed = picture(10, 10);
		// A 3 × 2 block at (5, 4), red 100 to 160.
		for (const y of [4, 5]) for (const x of [5, 6, 7]) changed[(y * 10 + x) * 4] = 160;
		const target = new Uint8ClampedArray(400);
		const result = comparePixels(picture(10, 10), changed, 10, 0, target, 2);
		expect(result).toEqual({ total: 100, different: 6, largest: 60, box: { x: 5, y: 4, width: 3, height: 2 } });
		expect([...target.subarray(45 * 4, 45 * 4 + 4)]).toEqual([120, 0, 0, 255]);
		expect([...target.subarray(0, 4)]).toEqual([0, 0, 0, 255]);
	});
	it("ignores small differences but still reports the largest", () => {
		const changed = picture(2, 1);
		changed[1] = 155;
		expect(comparePixels(picture(2, 1), changed, 2, 5)).toEqual({ total: 2, different: 0, largest: 5, box: null });
		expect(comparePixels(picture(2, 1), changed, 2, 4).different).toBe(1);
	});
	it("shows a change in transparency alone as grey", () => {
		const changed = picture(1, 1);
		changed[3] = 155;
		const target = new Uint8ClampedArray(4);
		comparePixels(picture(1, 1), changed, 1, 0, target);
		expect([...target]).toEqual([100, 100, 100, 255]);
	});
	it("never rounds a difference away", () => {
		expect(shareLabel(0, 10)).toBe("0%");
		expect(shareLabel(1, 1_000_000)).toBe("under 0.01%");
		expect(shareLabel(999_999, 1_000_000)).toBe("over 99.99%");
		expect(shareLabel(200, 307_200)).toBe("0.07%");
	});
});
