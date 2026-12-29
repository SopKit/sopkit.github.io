import { describe, expect, test } from "bun:test";
import { meanInterval, sampleSizeForMean, tCritical, waldInterval, wilsonInterval, zCritical } from "../../src/lib/calculators/confidence-interval";

describe("confidence-interval-calculator", () => {
	test("z values from a normal table", () => {
		for (const [level, z] of [[0.8, 1.2816], [0.9, 1.6449], [0.95, 1.96], [0.98, 2.3263], [0.99, 2.5758], [0.999, 3.2905]]) expect(zCritical(level)).toBeCloseTo(z, 4);
	});
	test("t values from a Student table", () => {
		const table: [number, number, number][] = [[0.95, 1, 12.706], [0.95, 9, 2.262], [0.99, 14, 2.977], [0.9, 5, 2.015], [0.95, 29, 2.045], [0.95, 120, 1.98], [0.98, 20, 2.528], [0.999, 2, 31.599]];
		for (const [level, df, t] of table) expect(tCritical(level, df)).toBeCloseTo(t, 3);
	});
	test("t meets z for a huge sample", () => {
		expect(tCritical(0.95, 1e7)).toBeCloseTo(zCritical(0.95), 6);
	});
	test("mean of 50, s = 5, n = 30", () => {
		// 2.0452 × 5/√30 = 1.8670
		const t = meanInterval(50, 5, 30, 0.95, "t");
		expect(t.low).toBeCloseTo(48.133, 3);
		expect(t.high).toBeCloseTo(51.867, 3);
		expect(meanInterval(50, 5, 30, 0.95, "z").margin).toBeCloseTo(1.7892, 4);
	});
	test("proportions", () => {
		// Wilson 95% for 10 of 100: 0.0552 to 0.1744. Wald for 520 of 1000: 0.52 ± 0.0310.
		const w = wilsonInterval(10, 100, 0.95);
		expect(w.low).toBeCloseTo(0.0552, 4);
		expect(w.high).toBeCloseTo(0.1744, 4);
		expect(waldInterval(520, 1000, 0.95).margin).toBeCloseTo(0.03097, 4);
		expect(wilsonInterval(0, 20, 0.95).low).toBe(0);
		expect(wilsonInterval(20, 20, 0.95).high).toBe(1);
	});
	test("sample size", () => {
		// (1.96 × 15 / 3)² = 96.04, so 97 people.
		expect(sampleSizeForMean(15, 3, 0.95)).toBe(97);
		const small = meanInterval(50, 5, 5, 0.95, "t").margin / 2;
		const n = sampleSizeForMean(5, small, 0.95, "t");
		expect(n).toBe(13);
		expect(meanInterval(50, 5, n, 0.95, "t").margin).toBeLessThanOrEqual(small);
		expect(meanInterval(50, 5, n - 1, 0.95, "t").margin).toBeGreaterThan(small);
	});
});
