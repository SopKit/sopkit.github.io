import { describe, expect, test } from "bun:test";
import { addFilmGrain, noiseTexture, seededRandom } from "../../src/lib/image/pixel-math";

const flat = (level: number, side = 200) => {
	const data = new Uint8ClampedArray(side * side * 4).fill(255);
	for (let i = 0; i < data.length; i += 4) data.fill(level, i, i + 3);
	return { data, width: side, height: side };
};
const spread = (data: Uint8ClampedArray, channel = 0) => {
	const values = Array.from({ length: data.length / 4 }, (_, index) => data[index * 4 + channel]);
	const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
	return { mean, deviation: Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length) };
};

describe("film grain", () => {
	test("keeps the average brightness and has the stated strength in the mid-tones", () => {
		for (const size of [1, 2, 3.5]) {
			const picture = flat(128);
			addFilmGrain(picture, { amount: 25, size, random: seededRandom(1) });
			const { mean, deviation } = spread(picture.data);
			expect(Math.abs(mean - 128)).toBeLessThan(0.6);
			// 25% of 48 levels.
			expect(Math.abs(deviation - 12)).toBeLessThan(0.6);
		}
	});
	test("is weaker in shadows than in mid-tones", () => {
		const dark = flat(40);
		addFilmGrain(dark, { amount: 25, random: seededRandom(2) });
		// Weight at 40/255: 0.3 + 2.8 x 0.1569 x 0.8431 = 0.670.
		expect(Math.abs(spread(dark.data).deviation - 12 * 0.67)).toBeLessThan(0.4);
	});
	test("one shared value for grey grain, separate values for colour grain, alpha untouched", () => {
		const grey = flat(128, 20);
		addFilmGrain(grey, { amount: 50, random: seededRandom(3) });
		for (let i = 0; i < grey.data.length; i += 4) {
			expect(grey.data[i]).toBe(grey.data[i + 1]);
			expect(grey.data[i + 3]).toBe(255);
		}
		const colored = flat(128, 20);
		addFilmGrain(colored, { amount: 50, color: true, random: seededRandom(3) });
		expect(colored.data.some((value, index) => index % 4 === 0 && value !== colored.data[index + 1])).toBe(true);
	});
	test("0% changes nothing", () => {
		const picture = flat(90, 10);
		addFilmGrain(picture, { amount: 0 });
		expect(picture.data[0]).toBe(90);
	});
});

describe("noise texture", () => {
	const options = { width: 256, height: 256, base: [120, 60, 200] as [number, number, number], strength: 16, seed: 7 };
	test("same seed, same pixels; another seed, other pixels", () => {
		expect(noiseTexture(options)).toEqual(noiseTexture(options));
		expect(noiseTexture(options)).not.toEqual(noiseTexture({ ...options, seed: 8 }));
	});
	test("averages to the background colour with the stated spread", () => {
		const { mean, deviation } = spread(noiseTexture(options));
		expect(Math.abs(mean - 120)).toBeLessThan(0.3);
		expect(Math.abs(deviation - 10.24)).toBeLessThan(0.3);
	});
	test("large grains tile: the jump across the seam is no bigger than between neighbours", () => {
		const data = noiseTexture({ ...options, size: 8 });
		const at = (x: number, y: number) => data[(y * 256 + x) * 4];
		let seam = 0, inside = 0;
		for (let y = 0; y < 256; y++) {
			seam += Math.abs(at(255, y) - at(0, y));
			inside += Math.abs(at(127, y) - at(128, y));
		}
		expect(seam).toBeLessThan(inside * 1.5);
	});
});
