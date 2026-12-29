import { describe, expect, test } from "bun:test";
import {
	adjustColors,
	applyAdjustments,
	autoAdjust,
	blur,
	blurPlane,
	gaussianKernel,
	NEUTRAL,
	reachOf,
	sharpen,
} from "../../src/lib/image/photo-adjust";

const rgba = (pixels: number[][]) => new Uint8ClampedArray(pixels.flatMap(([r, g, b, a = 255]) => [r, g, b, a]));
/** A picture with a straight edge down the middle: 100 on the left, 200 on the right. */
const edge = (width: number, height: number) =>
	rgba(Array.from({ length: width * height }, (_, i) => (i % width < width / 2 ? [100, 100, 100] : [200, 200, 200])));
const reds = (data: Uint8ClampedArray, width: number, row: number) =>
	Array.from({ length: width }, (_, x) => data[(row * width + x) * 4]);

describe("sharpening", () => {
	test("the kernel is a Gaussian with sigma 1", () => {
		// Values of exp(-x²/2) divided by their sum, from numpy.
		const expected = [0.00443305, 0.05400558, 0.24203623, 0.39905028, 0.24203623, 0.05400558, 0.00443305];
		gaussianKernel(1).forEach((weight, i) => expect(weight).toBeCloseTo(expected[i], 5));
	});
	test("a straight edge from 100 to 200 gets the overshoot of an unsharp mask", () => {
		const data = edge(20, 9);
		sharpen(data, 20, 9, 1, 1);
		// numpy: 99.557, 94.156, 69.953 | 230.047, 205.844, 200.443
		expect(reds(data, 20, 4).slice(6, 14)).toEqual([100, 100, 94, 70, 230, 206, 200, 200]);
	});
	test("a flat area does not change, and amount 0 changes nothing", () => {
		const flat = rgba(Array.from({ length: 64 }, () => [90, 120, 30]));
		sharpen(flat, 8, 8, 2, 1);
		expect([...flat.slice(0, 4)]).toEqual([90, 120, 30, 255]);
		const untouched = edge(20, 9);
		sharpen(untouched, 20, 9, 0, 1);
		expect(untouched).toEqual(edge(20, 9));
	});
	test("all channels move by the same amount, so an edge gets no colour fringe", () => {
		const data = rgba(Array.from({ length: 100 }, (_, i) => (i % 10 < 5 ? [120, 80, 60] : [200, 160, 140])));
		sharpen(data, 10, 10, 1, 1);
		for (let i = 0; i < data.length; i += 4) {
			expect(data[i] - data[i + 1]).toBe(40);
			expect(data[i + 1] - data[i + 2]).toBe(20);
		}
	});
});

describe("colour", () => {
	test("brightness and contrast", () => {
		const data = rgba([[100, 100, 100]]);
		adjustColors(data, { ...NEUTRAL, brightness: 110, contrast: 120 });
		// (100 × 1.1 − 127.5) × 1.2 + 127.5 = 106.5
		expect(data[0]).toBeGreaterThanOrEqual(106);
		expect(data[0]).toBeLessThanOrEqual(107);
	});
	test("saturation 0 gives the brightness of the colour", () => {
		const data = rgba([[200, 100, 50]]);
		adjustColors(data, { ...NEUTRAL, saturation: 0 });
		// 200 × 0.2126 + 100 × 0.7152 + 50 × 0.0722 = 117.65
		expect([...data]).toEqual([118, 118, 118, 255]);
	});
	test("warmth raises red and lowers blue", () => {
		const data = rgba([[100, 100, 100]]);
		adjustColors(data, { ...NEUTRAL, warmth: 50 });
		expect([...data]).toEqual([110, 100, 90, 255]);
	});
	test("neutral settings leave every byte alone", () => {
		const data = rgba([[1, 77, 254], [0, 255, 128]]);
		const before = data.slice();
		applyAdjustments(data, 2, 1, NEUTRAL, 1, 2);
		expect(data).toEqual(before);
	});
});

describe("blur", () => {
	test("keeps the average and clear pixels do not darken their neighbours", () => {
		const plane = new Float32Array(41 * 41);
		plane[20 * 41 + 20] = 1000;
		for (const sigma of [2, 4]) {
			const soft = blurPlane(plane, 41, 41, sigma);
			expect(soft.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1000, 0);
			// Peak of a 2-D Gaussian: 1000 / (2π σ²). Box averages may differ by a few percent.
			expect(soft[20 * 41 + 20] / (1000 / (2 * Math.PI * sigma * sigma))).toBeCloseTo(1, 1);
		}
		const data = rgba(Array.from({ length: 100 }, (_, i) => (i % 10 < 5 ? [200, 10, 10, 255] : [0, 0, 0, 0])));
		blur(data, 10, 10, 1);
		expect(Math.abs(data[5 * 40 + 16] - 200)).toBeLessThanOrEqual(1);
	});
	test("a strip with enough rows around it gives the same pixels as the whole picture", () => {
		const [width, height] = [24, 60];
		const source = rgba(Array.from({ length: width * height }, (_, i) => [(i * 37) % 256, (i * 91) % 256, (i * 13) % 256]));
		for (const settings of [{ ...NEUTRAL, sharpness: 80 }, { ...NEUTRAL, blur: 2, brightness: 120 }, { ...NEUTRAL, blur: 4 }]) {
			const whole = source.slice();
			applyAdjustments(whole, width, height, settings, 1, height);
			const reach = reachOf(settings, 1, height);
			const [from, to] = [20, 40];
			const top = Math.max(0, from - reach);
			const bottom = Math.min(height, to + reach);
			const strip = source.slice(top * width * 4, bottom * width * 4);
			applyAdjustments(strip, width, bottom - top, settings, 1, height);
			const inner = strip.slice((from - top) * width * 4, (to - top) * width * 4);
			const expected = whole.slice(from * width * 4, to * width * 4);
			inner.forEach((value, i) => expect(Math.abs(value - expected[i])).toBeLessThanOrEqual(1));
		}
	});
});

describe("auto", () => {
	const ramp = (low: number, high: number) =>
		rgba(Array.from({ length: 1000 }, (_, i) => Array(3).fill(Math.round(low + ((high - low) * i) / 999))));
	test("a dull picture from 40 to 220 is spread to about 12 and 243", () => {
		const settings = autoAdjust(ramp(40, 220));
		const data = rgba([[40, 40, 40], [220, 220, 220]]);
		adjustColors(data, settings);
		expect(Math.abs(data[0] - 12)).toBeLessThan(5);
		expect(Math.abs(data[4] - 243)).toBeLessThan(5);
	});
	test("a very flat picture is not pushed past contrast 150%, and its middle stays near medium gray", () => {
		const settings = autoAdjust(ramp(96, 166));
		expect(settings.contrast).toBe(150);
		const data = rgba([[96, 96, 96], [131, 131, 131], [166, 166, 166]]);
		adjustColors(data, settings);
		expect(Math.abs(data[4] - 129)).toBeLessThan(5);
		expect(data[0]).toBeLessThan(85);
		expect(data[8]).toBeGreaterThan(175);
	});
	test("a dark picture gets brighter", () => {
		expect(autoAdjust(ramp(5, 100)).brightness).toBe(160);
	});
	test("a picture that already uses the full range keeps its light", () => {
		const settings = autoAdjust(ramp(0, 255));
		expect([settings.brightness, settings.contrast]).toEqual([100, 100]);
	});
	test("an empty or one-colour picture does not fail", () => {
		expect(autoAdjust(new Uint8ClampedArray(16)).brightness).toBe(100);
		expect(autoAdjust(ramp(90, 90)).contrast).toBe(100);
	});
});
