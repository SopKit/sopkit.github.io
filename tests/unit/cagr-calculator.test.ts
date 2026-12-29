import { describe, expect, test } from "bun:test";
import { calculateCagr, futureValueAtCagr, yearsBetween } from "../../src/lib/calculators/cagr";

describe("CAGR", () => {
	test("checks by compounding back", () => {
		for (const [start, end, years] of [[100000, 250000, 5], [50000, 40000, 3], [1000, 1000, 7], [1, 1000000, 20]]) {
			const r = calculateCagr(start, end, years);
			if (!("value" in r)) throw new Error("expected a rate");
			let value = start;
			for (let i = 0; i < years; i++) value *= 1 + r.value;
			expect(value / end).toBeCloseTo(1, 9);
		}
	});
	test("a total loss is −100% and overflow is an error", () => {
		expect(calculateCagr(100, 0, 3)).toEqual({ ok: true, value: -1 });
		expect(calculateCagr(1, 1e9, 0.001).ok).toBe(false);
		expect(futureValueAtCagr(1000, 1e6, 200).ok).toBe(false);
	});
	test("leap days count in a date range", () => {
		expect(yearsBetween("2021-04-01", "2026-04-01") * 365.25).toBeCloseTo(1826, 6);
	});
});
