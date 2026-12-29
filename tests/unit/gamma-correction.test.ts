import { describe, expect, test } from "bun:test";
import { applyGamma, gammaTable } from "../../src/lib/image/pixel-math";

describe("gamma correction", () => {
	test("matches the power formula at known points", () => {
		// 50% linear light is 186 in a 2.2 gamma encoding, the figure quoted in most gamma primers.
		expect(gammaTable(2.2)[127]).toBe(186);
		expect(gammaTable(2.2)[128]).toBe(186);
		// Square root and square: gamma 2 and 0.5.
		expect(gammaTable(2)[64]).toBe(Math.round(Math.sqrt(64 / 255) * 255));
		expect(gammaTable(0.5)[128]).toBe(64);
	});
	test("leaves black, white and alpha alone; gamma 1 changes nothing", () => {
		for (const gamma of [0.1, 0.45, 1.4, 5]) {
			expect(gammaTable(gamma)[0]).toBe(0);
			expect(gammaTable(gamma)[255]).toBe(255);
		}
		expect(Array.from(gammaTable(1))).toEqual(Array.from({ length: 256 }, (_, index) => index));
		const data = new Uint8ClampedArray([128, 0, 255, 40]);
		applyGamma({ data }, 0.5);
		expect(Array.from(data)).toEqual([64, 0, 255, 40]);
	});
	test("rejects zero and negative gamma", () => {
		expect(() => gammaTable(0)).toThrow();
		expect(() => gammaTable(-1)).toThrow();
	});
});
