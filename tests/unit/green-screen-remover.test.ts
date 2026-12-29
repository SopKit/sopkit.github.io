import { describe, expect, test } from "bun:test";
import { applyChromaKey, findScreenColor, parseHex, type Rgb } from "../../src/lib/image/chroma-key";

const picture = (width: number, height: number, at: (x: number, y: number) => Rgb) => {
	const data = new Uint8ClampedArray(width * height * 4);
	for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) data.set([...at(x, y), 255], (y * width + x) * 4);
	return { width, height, data };
};
const row = (...colors: Rgb[]) => picture(colors.length, 1, (x) => colors[x]);
const alphas = (p: { data: Uint8ClampedArray }) => Array.from({ length: p.data.length / 4 }, (_, i) => p.data[i * 4 + 3]);
const defaults = { tolerance: 45, softness: 35, spill: false };
// A usual chroma green, then the same screen in shadow and with camera gray in it.
const GREEN: Rgb = [0, 177, 64];

describe("removing the screen", () => {
	test("one key covers bright, shadowed and washed-out parts of the same screen", () => {
		const p = row(GREEN, [0, 88, 32], [40, 190, 90], [20, 60, 30]);
		applyChromaKey(p, { key: GREEN, ...defaults });
		expect(alphas(p)).toEqual([0, 0, 0, 0]);
	});
	test("skin, white, black, gray, red and navy stay fully opaque", () => {
		const p = row([222, 178, 150], [90, 60, 45], [255, 255, 255], [0, 0, 0], [128, 128, 128], [200, 30, 30], [40, 60, 120]);
		expect(applyChromaKey(p, { key: GREEN, ...defaults })).toBe(0);
		expect(alphas(p)).toEqual(Array(7).fill(255));
	});
	test("a blended edge pixel becomes half transparent", () => {
		const p = row([111, 178, 107]); // half skin, half screen
		applyChromaKey(p, { key: GREEN, ...defaults });
		expect(p.data[3]).toBeGreaterThan(90);
		expect(p.data[3]).toBeLessThan(200);
	});
	test("spill control caps green at the stronger of red and blue, and leaves neutral colors alone", () => {
		const p = row([150, 170, 140], [128, 128, 128]);
		applyChromaKey(p, { key: GREEN, ...defaults, spill: true });
		expect([...p.data.slice(0, 3)]).toEqual([150, 150, 140]);
		expect([...p.data.slice(4, 7)]).toEqual([128, 128, 128]);
	});
	test("a gray key is refused", () => {
		expect(() => applyChromaKey(row([0, 0, 0]), { key: [200, 200, 205], ...defaults })).toThrow("almost gray");
	});
});

describe("finding the screen", () => {
	const subject = (screen: Rgb) => picture(200, 100, (x, y) => (x > 60 && x < 140 && y > 20 ? [220, 180, 150] : screen));
	test("reads green and blue screens from the edges", () => {
		expect(findScreenColor(subject([48, 168, 72]))).toEqual([48, 168, 72]);
		expect(findScreenColor(subject([20, 60, 180]))).toEqual([20, 60, 180]);
	});
	test("does not invent one", () => {
		expect(findScreenColor(subject([200, 200, 200]))).toBeNull();
		expect(findScreenColor(subject([48, 168, 72]), "blue")).toBeNull();
	});
});

test("reads hex colors", () => {
	expect(parseHex("#00B140")).toEqual([0, 177, 64]);
	expect(() => parseHex("green")).toThrow("six digits");
});
