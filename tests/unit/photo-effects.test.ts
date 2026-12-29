import { describe, expect, test } from "bun:test";
import {
	applySteps,
	blurPlane,
	boxWidths,
	dotCoverage,
	dotRadius,
	duotone,
	emboss,
	filterStep,
	gaussianBlur,
	halftoneDots,
	invertColors,
	invertLightness,
	otsuCutoff,
	pencilSketch,
	posterTable,
	posterize,
	sepia,
	solarize,
	threshold,
	tint,
	toGrayscale,
	unsharpMask,
	vignette,
} from "../../src/lib/image/photo-effects";

type Pixel = [number, number, number, number?];

const row = (...pixels: Pixel[]) => ({ data: Uint8ClampedArray.from(pixels.flatMap(([r, g, b, a = 255]) => [r, g, b, a])), width: pixels.length, height: 1 });
const picture = (width: number, height: number, light: (x: number, y: number) => number) => {
	const data = new Uint8ClampedArray(width * height * 4);
	for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) data.set([light(x, y), light(x, y), light(x, y), 255], (y * width + x) * 4);
	return { data, width, height };
};
const pixel = ({ data, width }: { data: Uint8ClampedArray; width: number }, x: number, y = 0) => Array.from(data.subarray((y * width + x) * 4, (y * width + x) * 4 + 4));
const after = <T extends { data: Uint8ClampedArray; width: number }>(image: T, change: (image: T) => void) => {
	change(image);
	return image;
};

describe("black and white", () => {
	test("Rec. 709 weights: 255 x 0.2126, 0.7152 and 0.0722", () => {
		const image = after(row([255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 255], [10, 20, 30]), (it) => toGrayscale(it));
		expect([0, 1, 2, 3, 4].map((x) => pixel(image, x)[0])).toEqual([54, 182, 18, 255, 19]);
		expect(pixel(image, 0)).toEqual([54, 54, 54, 255]);
	});
	test("average, single channel and contrast", () => {
		expect(pixel(after(row([200, 100, 0]), (it) => toGrayscale(it, { tone: "average" })), 0)[0]).toBe(100);
		expect(pixel(after(row([200, 100, 0]), (it) => toGrayscale(it, { tone: "red" })), 0)[0]).toBe(200);
		// (100 - 127.5) x 2 + 127.5 = 72.5; 200 goes past white and stops at 255.
		const image = after(row([100, 100, 100], [200, 200, 200]), (it) => toGrayscale(it, { contrast: 200 }));
		expect([pixel(image, 0)[0], pixel(image, 1)[0]]).toEqual([73, 255]);
	});
	test("threshold keeps the cutoff itself white and removes transparency", () => {
		const image = after(row([127, 127, 127], [128, 128, 128], [0, 0, 0, 0]), (it) => threshold(it, { cutoff: 128 }));
		expect([pixel(image, 0), pixel(image, 1), pixel(image, 2)]).toEqual([[0, 0, 0, 255], [255, 255, 255, 255], [255, 255, 255, 255]]);
		expect(pixel(after(row([127, 127, 127]), (it) => threshold(it, { cutoff: 128, swap: true })), 0)[0]).toBe(255);
	});
	test("Otsu lands in the gap between two groups of tones", () => {
		expect(otsuCutoff(picture(20, 10, (x) => (x < 14 ? 40 : 180)))).toBe(111);
		const noisy = picture(100, 10, (x, y) => (x < 30 ? 40 + ((x + y) % 11) : 190 + ((x * 3 + y) % 21)));
		expect(otsuCutoff(noisy)).toBeGreaterThan(50);
		expect(otsuCutoff(noisy)).toBeLessThanOrEqual(190);
	});
});

describe("color effects", () => {
	test("sepia matrix worked by hand for 10, 20, 30", () => {
		// 3.93 + 15.38 + 5.67 = 24.98; 3.49 + 13.72 + 5.04 = 22.25; 2.72 + 10.68 + 3.93 = 17.33
		expect(pixel(after(row([10, 20, 30]), (it) => sepia(it, 1)), 0)).toEqual([25, 22, 17, 255]);
		// White: 1.351, 1.203 and 0.937 times 255.
		expect(pixel(after(row([255, 255, 255]), (it) => sepia(it, 1)), 0)).toEqual([255, 255, 239, 255]);
		expect(pixel(after(row([10, 20, 30]), (it) => sepia(it, 0)), 0)).toEqual([10, 20, 30, 255]);
	});
	test("invert 10, 20, 30 gives 245, 235, 225 and twice gives the original", () => {
		const image = after(row([10, 20, 30, 77]), invertColors);
		expect(pixel(image, 0)).toEqual([245, 235, 225, 77]);
		expect(pixel(after(image, invertColors), 0)).toEqual([10, 20, 30, 77]);
	});
	test("brightness-only invert keeps hue and saturation", () => {
		// 255 - 200 - 50 = 5; pure red has lightness 50% and stays.
		const image = after(row([200, 100, 50], [255, 0, 0], [255, 255, 255], [10, 20, 30]), invertLightness);
		expect([0, 1, 2, 3].map((x) => pixel(image, x).slice(0, 3))).toEqual([[205, 105, 55], [255, 0, 0], [0, 0, 0], [225, 235, 245]]);
	});
	test("duotone maps the ends to the two colors and mid gray half way", () => {
		const image = after(row([0, 0, 0], [255, 255, 255], [51, 51, 51]), (it) => duotone(it, { shadows: [0, 0, 100], highlights: [255, 200, 0] }));
		expect([0, 1, 2].map((x) => pixel(image, x).slice(0, 3))).toEqual([[0, 0, 100], [255, 200, 0], [51, 40, 80]]);
	});
	test("tint at 100% is a duotone from black to the color", () => {
		expect(pixel(after(row([255, 255, 255]), (it) => tint(it, [180, 112, 255], 1)), 0).slice(0, 3)).toEqual([180, 112, 255]);
		expect(pixel(after(row([100, 100, 100]), (it) => tint(it, [0, 0, 0], 0.5)), 0).slice(0, 3)).toEqual([50, 50, 50]);
	});
	test("posterize steps", () => {
		expect([...new Set(posterTable(4))]).toEqual([0, 85, 170, 255]);
		expect([...new Set(posterTable(2))]).toEqual([0, 255]);
		expect(posterTable(4)[42]).toBe(0);
		expect(posterTable(4)[43]).toBe(85);
		expect(new Set(posterTable(32)).size).toBe(32);
		expect(pixel(after(row([255, 0, 0]), (it) => posterize(it, 3, true)), 0).slice(0, 3)).toEqual([0, 0, 0]);
	});
	test("solarize flips only what is above the cutoff", () => {
		const image = after(row([100, 128, 200]), (it) => solarize(it, 127.5));
		expect(pixel(image, 0).slice(0, 3)).toEqual([100, 127, 55]);
	});
	test("filter steps match the CSS definitions", () => {
		const run = (color: Pixel, ...steps: number[][]) => pixel(after(row(color), (it) => applySteps(it, steps)), 0).slice(0, 3);
		expect(run([10, 20, 30], filterStep.invert(1))).toEqual([245, 235, 225]);
		expect(run([10, 20, 30], filterStep.sepia(1))).toEqual([25, 22, 17]);
		expect(run([255, 0, 0], filterStep.grayscale(1))).toEqual([54, 54, 54]);
		expect(run([10, 20, 30], filterStep.grayscale(0), filterStep.sepia(0), filterStep.saturate(1))).toEqual([10, 20, 30]);
		expect(run([100, 100, 100], filterStep.brightness(1.5), filterStep.contrast(2))).toEqual([173, 173, 173]);
	});
});

/** Share of a normal distribution below z (Abramowitz and Stegun 26.2.17, error below 7.5e-8). */
function normal(z: number): number {
	const t = 1 / (1 + 0.2316419 * Math.abs(z));
	const tail = (Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
	return z > 0 ? 1 - tail : tail;
}

describe("blur and sharpen", () => {
	test("a blurred step follows the normal distribution for small and large radii", () => {
		for (const sigma of [1, 2.5, 6, 20]) {
			const image = after(picture(201, 3, (x) => (x < 100 ? 0 : 255)), (it) => gaussianBlur(it, sigma));
			for (const z of [-2, -1, -0.5, 0.5, 1, 2]) {
				const x = Math.round(99.5 + z * sigma);
				expect(Math.abs(pixel(image, x, 1)[0] - 255 * normal((x - 99.5) / sigma))).toBeLessThan(255 * 0.02);
			}
		}
	});
	test("box widths have the variance of the Gaussian", () => {
		for (const sigma of [3, 6, 40]) {
			const variance = boxWidths(sigma).reduce((sum, width) => sum + (width * width - 1) / 12, 0);
			expect(Math.abs(Math.sqrt(variance) / sigma - 1)).toBeLessThan(0.06);
		}
	});
	test("the frame stays opaque and flat areas stay flat", () => {
		const image = after(picture(30, 20, () => 200), (it) => gaussianBlur(it, 9));
		expect(pixel(image, 0, 0)).toEqual([200, 200, 200, 255]);
		expect(pixel(image, 29, 19)).toEqual([200, 200, 200, 255]);
	});
	test("a radius larger than the picture does not fail", () => {
		const plane = Float32Array.from([0, 100, 200, 100]);
		blurPlane(plane, new Float32Array(4), 2, 2, 50);
		expect(plane.every((value) => Number.isFinite(value) && value >= 0 && value <= 200)).toBe(true);
	});
	test("clear pixels do not darken a colored edge", () => {
		const image = after(row(...Array.from({ length: 20 }, (_, x): Pixel => (x < 10 ? [200, 30, 30] : [0, 0, 0, 0]))), (it) => gaussianBlur(it, 1));
		expect(pixel(image, 10).slice(0, 3)).toEqual([200, 30, 30]);
		expect(pixel(image, 10)[3]).toBeGreaterThan(60);
		expect(pixel(image, 10)[3]).toBeLessThan(128);
	});
	test("sharpening makes the dark side darker and the light side lighter, and nothing at the frame", () => {
		const image = after(picture(40, 5, (x) => (x < 20 ? 100 : 150)), (it) => unsharpMask(it, { amount: 1, radius: 1 }));
		expect(pixel(image, 19, 2)[0]).toBeLessThan(90);
		expect(pixel(image, 20, 2)[0]).toBeGreaterThan(160);
		expect([pixel(image, 0, 2)[0], pixel(image, 39, 2)[0], pixel(image, 10, 0)[0]]).toEqual([100, 150, 100]);
	});
	test("small differences are left alone when asked", () => {
		const image = after(picture(40, 5, (x) => (x < 20 ? 100 : 104)), (it) => unsharpMask(it, { amount: 5, radius: 1, ignore: 5 }));
		expect([pixel(image, 19, 2)[0], pixel(image, 20, 2)[0]]).toEqual([100, 104]);
	});
});

describe("relief, frame and sketch", () => {
	test("emboss: flat is 128, no false line where rows meet the frame", () => {
		const image = after(picture(12, 6, (x) => (x < 6 ? 100 : 120)), (it) => emboss(it, 2));
		expect(Array.from({ length: 12 }, (_, x) => pixel(image, x, 3)[0])).toEqual([128, 128, 128, 128, 128, 168, 168, 128, 128, 128, 128, 128]);
	});
	test("vignette leaves the center and reaches the set strength in the corner", () => {
		const image = after(picture(201, 101, () => 200), (it) => vignette(it, { amount: 0.5, clear: 0.4 }));
		expect(pixel(image, 100, 50)[0]).toBe(200);
		expect(pixel(image, 0, 0)[0]).toBeGreaterThanOrEqual(100);
		expect(pixel(image, 0, 0)[0]).toBeLessThanOrEqual(101);
		expect(pixel(image, 0, 0)).toEqual(pixel(image, 200, 100));
		expect(pixel(after(picture(21, 21, () => 100), (it) => vignette(it, { amount: 1, clear: 0, color: [255, 255, 255] })), 0, 0)[0]).toBeGreaterThan(250);
	});
	test("a sketch of an even area is white paper, and an edge leaves its stroke on the dark side", () => {
		const image = after(picture(60, 5, (x) => (x < 30 ? 80 : 200)), (it) => pencilSketch(it, { radius: 2 }));
		expect(pixel(image, 5, 2)[0]).toBe(255);
		expect(pixel(image, 55, 2)[0]).toBe(255);
		expect(pixel(image, 29, 2)[0]).toBeLessThan(150);
		expect(pixel(image, 31, 2)[0]).toBe(255);
	});
});

describe("halftone", () => {
	test("dot area matches the tone, also after dots touch", () => {
		expect(dotCoverage(0.5)).toBeCloseTo(Math.PI / 4, 10);
		expect(dotCoverage(Math.SQRT1_2)).toBe(1);
		// Independent check: count points of a fine grid that fall inside a dot or one of its neighbors.
		for (const radius of [0.3, 0.55, 0.65]) {
			let inside = 0;
			for (let y = 0; y < 400; y++) for (let x = 0; x < 400; x++) if (Math.hypot((x + 0.5) / 400 - 0.5, (y + 0.5) / 400 - 0.5) <= radius) inside++;
			expect(Math.abs(dotCoverage(radius) - inside / 160000)).toBeLessThan(0.002);
		}
		expect(dotCoverage(dotRadius(0.5))).toBeCloseTo(0.5, 2);
		expect(dotRadius(0)).toBe(0);
		expect(dotRadius(1)).toBeCloseTo(Math.SQRT1_2, 4);
	});
	test("one dot per cell, at the chosen spacing and angle", () => {
		const image = picture(200, 200, () => 127.5);
		const dots = halftoneDots(image, { spacing: 10, angle: 45 });
		let inside = 0;
		let nearest = Number.POSITIVE_INFINITY;
		for (let i = 0; i < dots.length; i += 3) {
			if (dots[i] >= 0 && dots[i] < 200 && dots[i + 1] >= 0 && dots[i + 1] < 200) inside++;
			if (i > 0) nearest = Math.min(nearest, Math.hypot(dots[i] - dots[0], dots[i + 1] - dots[1]));
		}
		expect(Math.abs(inside - 400)).toBeLessThan(25);
		expect(nearest).toBeCloseTo(10, 3);
	});
	test("white paper gets no dots and each ink answers to its own color", () => {
		expect(halftoneDots(picture(50, 50, () => 255), { spacing: 5, angle: 45 }).length).toBe(0);
		const red = { data: Uint8ClampedArray.from(Array.from({ length: 2500 }, () => [255, 0, 0, 255]).flat()), width: 50, height: 50 };
		expect(halftoneDots(red, { spacing: 5, angle: 0, ink: "cyan" }).length).toBe(0);
		expect(halftoneDots(red, { spacing: 5, angle: 0, ink: "black" }).length).toBe(0);
		expect(halftoneDots(red, { spacing: 5, angle: 0, ink: "magenta" })[2]).toBeCloseTo(5 * Math.SQRT1_2, 2);
	});
});
