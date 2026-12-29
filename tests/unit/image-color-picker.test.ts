import { describe, expect, test } from "bun:test";
import { colorFormats, sampleColor, toCmyk, toHex, toHsl, toHsv } from "../../src/lib/image/color-sample";

const rgb = (r: number, g: number, b: number, a = 1) => ({ r, g, b, a });

describe("image colour picker", () => {
	test("conversions of CSS named colours with published HSL values", () => {
		// CSS Color 4: rebeccapurple = #663399 = hsl(270 50% 40%), tomato = #ff6347 = hsl(9 100% 64%).
		expect(toHex(rgb(102, 51, 153))).toBe("#663399");
		expect(toHsl(rgb(102, 51, 153))).toEqual([270, 50, 40]);
		expect(toHsl(rgb(255, 99, 71))).toEqual([9, 100, 64]);
		expect(toHsv(rgb(102, 51, 153))).toEqual([270, 67, 60]);
		expect(toCmyk(rgb(102, 51, 153))).toEqual([33, 67, 0, 40]);
		expect(toHsl(rgb(255, 255, 255))).toEqual([0, 0, 100]);
		expect(toCmyk(rgb(0, 0, 0))).toEqual([0, 0, 0, 100]);
	});
	test("a hue just under 360 wraps to 0", () => {
		expect(toHsl(rgb(255, 0, 1))[0]).toBe(0);
	});
	test("averages a square, clips at the border and ignores transparent pixels", () => {
		const data = new Uint8ClampedArray([255, 0, 0, 255, 0, 0, 255, 255, 10, 20, 30, 0, 40, 40, 40, 255]);
		const source = { data, width: 2, height: 2 };
		expect(sampleColor(source, 0, 0, 1)).toEqual(rgb(255, 0, 0));
		// Three opaque pixels: (255+0+40)/3, (0+0+40)/3, (0+255+40)/3.
		expect(sampleColor(source, 0, 0, 3)).toEqual(rgb(98, 13, 98, 0.75));
		expect(sampleColor(source, 0, 1, 1)).toEqual(rgb(0, 0, 0, 0));
	});
	test("half-transparent colours keep their opacity in the text", () => {
		const [hex, plain] = colorFormats(rgb(255, 0, 0, 0.5));
		expect(hex.value).toBe("#FF000080");
		expect(plain.value).toBe("rgb(255 0 0 / 0.5)");
	});
});
