import { describe, expect, it } from "bun:test";
import { quantize } from "gifenc";
import { distinctColors, paint, paletteShares, type Quantizer, reduceColors } from "../../src/lib/image/palette";

const picture = (...colors: number[][]) => new Uint8ClampedArray(colors.flat());
const RED = [255, 0, 0, 255];
const BLUE = [0, 0, 255, 255];
const CLEAR = [12, 34, 56, 0];
const quantizer = quantize as unknown as Quantizer;

/** A gray ramp, 0 to 255, on `rows` rows. */
const ramp = (rows: number) => {
	const pixels = new Uint8ClampedArray(256 * rows * 4);
	for (let i = 0; i < 256 * rows; i++) pixels.set([i % 256, i % 256, i % 256, 255], i * 4);
	return pixels;
};

describe("distinctColors", () => {
	it("counts colors and treats all see-through pixels as one", () => {
		const found = distinctColors(picture(RED, BLUE, RED, CLEAR, [1, 2, 3, 0]), 10);
		expect([...(found?.values() ?? [])]).toEqual([2, 1, 2]);
	});
	it("gives up above the limit", () => {
		expect(distinctColors(ramp(1), 255)).toBeNull();
		expect(distinctColors(ramp(1), 256)?.size).toBe(256);
	});
});

describe("reduceColors", () => {
	it("changes nothing when the picture has few enough colors", () => {
		const pixels = picture(RED, BLUE, RED, BLUE);
		const reduced = reduceColors(pixels, 2, 4, true, quantizer);
		expect(reduced.exact).toBe(true);
		expect([...paint(reduced)]).toEqual([...pixels]);
	});
	it("never returns more colors than asked for", () => {
		for (const colors of [2, 5, 16, 64]) {
			for (const dither of [false, true]) {
				const reduced = reduceColors(ramp(4), 256, colors, dither, quantizer);
				expect(reduced.palette.length).toBeLessThanOrEqual(colors);
				expect(distinctColors(paint(reduced), 256)?.size ?? 999).toBeLessThanOrEqual(colors);
			}
		}
	});
	it("keeps see-through pixels see-through and counts them as a color", () => {
		const pixels = new Uint8ClampedArray([...CLEAR, ...ramp(1), ...CLEAR, ...CLEAR, ...CLEAR]);
		const reduced = reduceColors(pixels, 65, 4, true, quantizer);
		expect(reduced.palette.length).toBeLessThanOrEqual(4);
		const out = paint(reduced);
		expect([out[3], out[out.length - 1]]).toEqual([0, 0]);
		for (let p = 7; p < 256 * 4; p += 4) expect(out[p]).toBe(255);
	});
	it("keeps the average brightness of an even gray when it mixes dots", () => {
		// Gray 100 with only black and white to draw it: 100 / 255 = 39% of the dots must be white.
		const pixels = new Uint8ClampedArray(64 * 64 * 4);
		for (let i = 0; i < 64 * 64; i++) pixels.set([100, 100, 100, 255], i * 4);
		const blackAndWhite: Quantizer = () => [[0, 0, 0], [255, 255, 255]];
		pixels.set([0, 0, 0, 255, 255, 255, 255, 255, 50, 50, 50, 255], 0);
		const reduced = reduceColors(pixels, 64, 2, true, blackAndWhite);
		const white = paletteShares(reduced).find(({ hex }) => hex === "#FFFFFF")?.share ?? 0;
		expect(white).toBeGreaterThan(0.37);
		expect(white).toBeLessThan(0.41);
	});
	it("spends few colors on the picture, not on soft edges", () => {
		const soft = [40, 80, 120, 160, 200].map((alpha) => [255, 0, 0, alpha]);
		const pixels = picture(RED, BLUE, ...soft, CLEAR);
		const reduced = reduceColors(pixels, 4, 3, false, quantizer);
		expect(reduced).toMatchObject({ exact: false, hardEdges: true });
		// Alpha 40, 80 and 120 become clear; 160 and 200 become solid red.
		expect([...paint(reduced)]).toEqual([RED, BLUE, [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], RED, RED, [0, 0, 0, 0]].flat());
	});
	it("refuses a number outside 2 to 256", () => {
		for (const colors of [1, 257, 2.5, Number.NaN]) expect(() => reduceColors(ramp(1), 256, colors, false, quantizer)).toThrow("2 to 256");
	});
});

describe("paletteShares", () => {
	it("lists the most common color first", () => {
		const reduced = reduceColors(picture(RED, BLUE, BLUE, BLUE), 2, 4, false, quantizer);
		expect(paletteShares(reduced)).toEqual([{ hex: "#0000FF", share: 0.75 }, { hex: "#FF0000", share: 0.25 }]);
	});
});
