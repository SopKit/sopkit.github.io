import { describe, expect, test } from "bun:test";
import { binomial, binomialPmf, oneIn, parseProbability, percentText, twoEvents } from "../../src/lib/calculators/probability";

describe("probability-calculator", () => {
	test("five heads in ten flips is 252 in 1024", () => {
		expect(binomial(10, 5, 0.5).exactly).toBeCloseTo(252 / 1024, 14);
	});
	test("the two bets of the Chevalier de Méré", () => {
		expect(binomial(4, 1, 1 / 6).atLeast).toBeCloseTo(1 - (5 / 6) ** 4, 14);
		expect(binomial(24, 1, 1 / 36).atLeast).toBeCloseTo(1 - (35 / 36) ** 24, 13);
	});
	test("probabilities add up", () => {
		for (const [n, p] of [[20, 0.1], [200, 0.37], [3000, 0.5]] as const) {
			let total = 0;
			for (let k = 0; k <= n; k++) total += binomialPmf(n, k, p);
			expect(total).toBeCloseTo(1, 9);
		}
	});
	test("large samples: 500 heads in 1000 flips", () => {
		// C(1000, 500) / 2^1000 with exact integers.
		let ways = 1n;
		for (let i = 1n; i <= 500n; i++) ways = (ways * (500n + i)) / i;
		const exact = Number((ways * 10n ** 18n) / 2n ** 1000n) / 1e18;
		expect(binomialPmf(1000, 500, 0.5)).toBeCloseTo(exact, 12);
	});
	test("certain and impossible tries", () => {
		expect(binomial(5, 5, 1).exactly).toBe(1);
		expect(binomial(5, 1, 0).atLeast).toBe(0);
	});
	test("two events", () => {
		const r = twoEvents(1 / 2, 1 / 6, "independent");
		expect(r.both).toBeCloseTo(1 / 12, 14);
		expect(r.either).toBeCloseTo(7 / 12, 14);
		expect(r.neither).toBeCloseTo(5 / 12, 14);
		expect(twoEvents(1 / 6, 1 / 6, "exclusive").either).toBeCloseTo(1 / 3, 14);
	});
	test("reading and showing chances", () => {
		expect(parseProbability("25%")).toBe(0.25);
		expect(parseProbability("1/4")).toBe(0.25);
		expect(parseProbability("1.5")).toBeNull();
		expect(parseProbability("")).toBeNull();
		expect(percentText(0.24609375)).toBe("24.6094%");
		expect(oneIn(1 / 13)).toBe("1 in 13");
		expect(oneIn(4 / 52)).toBe("1 in 13");
		expect(oneIn(1 / 13983816)).toBe("1 in 13,983,816");
		expect(oneIn(252 / 1024)).toBe("about 1 in 4.063");
	});
});
