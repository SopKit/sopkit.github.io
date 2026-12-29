import { describe, expect, it } from "bun:test";
import { randomBelow, randomInt, sampleDistinct, shuffled, type FillWords } from "@/lib/random/secure-int";
import { drawNumbers, formatNumbers, summarise, type NumberRequest } from "@/lib/random/number-set";

/** Feeds chosen 53-bit draws, one after another. */
const feed = (draws: number[]): FillWords => {
	let i = 0;
	return (words) => {
		const draw = draws[i++];
		if (draw === undefined) throw new Error("ran out of draws");
		words[0] = Math.floor(draw / 2 ** 32) * 2 ** 11;
		words[1] = draw % 2 ** 32;
	};
};
const base: NumberRequest = { min: "1", max: "100", count: "10", decimals: "0", unique: true, sort: "none" };
const ask = (change: Partial<NumberRequest>, fill?: FillWords) => drawNumbers({ ...base, ...change }, fill);
const values = (change: Partial<NumberRequest>, fill?: FillWords) => {
	const result = ask(change, fill);
	if ("error" in result) throw new Error(result.error);
	return result.values;
};

describe("no modulo bias", () => {
	it("throws away draws from the incomplete last block", () => {
		// 2^53 mod 6 is 2, so the two highest draws must be redrawn.
		expect(2 ** 53 % 6).toBe(2);
		expect(randomBelow(6, feed([2 ** 53 - 1, 2 ** 53 - 2, 4]))).toBe(4);
		expect(randomBelow(6, feed([2 ** 53 - 3]))).toBe(5);
	});
	it("maps equal numbers of draws to each value", () => {
		const seen = new Array(6).fill(0);
		for (let draw = 0; draw < 600; draw++) seen[randomBelow(6, feed([draw]))]++;
		expect(seen).toEqual([100, 100, 100, 100, 100, 100]);
	});
	it("covers the range and nothing else", () => {
		const seen = new Set(Array.from({ length: 3000 }, () => randomInt(-2, 2)));
		expect([...seen].sort((a, b) => a - b)).toEqual([-2, -1, 0, 1, 2]);
		expect(randomBelow(1)).toBe(0);
		expect(() => randomBelow(0)).toThrow();
	});
	it("spreads real draws evenly (chi-square, 9 degrees of freedom)", () => {
		const n = 100_000;
		const seen = new Array(10).fill(0);
		for (let i = 0; i < n; i++) seen[randomBelow(10)]++;
		const chi = seen.reduce((sum, c) => sum + (c - n / 10) ** 2 / (n / 10), 0);
		expect(chi).toBeLessThan(40); // passes by chance all but about 1 time in 100,000
	});
});

describe("drawing without repeats", () => {
	it("can use up a whole range", () => {
		expect(sampleDistinct(1000, 1000).sort((a, b) => a - b)).toEqual(Array.from({ length: 1000 }, (_, i) => i));
	});
	it("gives each of the 6 orders of 3 items for one sixth of the draws", () => {
		const orders = new Map<string, number>();
		for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) {
			const order = shuffled(["x", "y", "z"], feed([a, b])).join("");
			orders.set(order, (orders.get(order) ?? 0) + 1);
		}
		expect(orders.size).toBe(6);
	});
});

describe("number requests", () => {
	it("stays inside the range, both ends included", () => {
		expect(values({ min: "5", max: "5", count: "1" })).toEqual(["5"]);
		expect(values({ min: "1", max: "49", count: "49", sort: "asc" })[0]).toBe("1");
		expect(values({ min: "-3", max: "3", count: "7", sort: "desc" })).toEqual(["3", "2", "1", "0", "-1", "-2", "-3"]);
	});
	it("gives decimal ends the same chance as the middle", () => {
		// 0.0 to 1.0 with one decimal is 11 values; draw n maps to n/10.
		const all = Array.from({ length: 11 }, (_, n) => values({ min: "0", max: "1", count: "1", decimals: "1" }, feed([n]))[0]);
		expect(all).toEqual(["0.0", "0.1", "0.2", "0.3", "0.4", "0.5", "0.6", "0.7", "0.8", "0.9", "1.0"]);
	});
	it("is exact where 1.005 * 1000 is not", () => {
		expect(values({ min: "1.005", max: "1.005", count: "1", decimals: "3" })).toEqual(["1.005"]);
		expect(values({ min: "0.25", max: "0.75", count: "5", decimals: "1", sort: "asc" })).toEqual(["0.3", "0.4", "0.5", "0.6", "0.7"]);
	});
	it("explains what is wrong", () => {
		const message = (change: Partial<NumberRequest>) => (ask(change) as { error: string }).error;
		expect(message({ min: "" })).toContain("Minimum");
		expect(message({ max: "1e9" })).toContain("Maximum");
		expect(message({ min: "9", max: "1" })).toContain("larger");
		expect(message({ count: "101" })).toContain("Only 100 different values");
		expect(message({ count: "10001", unique: false })).toContain("10,000");
		expect(message({ count: "2.5" })).toContain("how many");
		expect(message({ min: "0.2", max: "0.8", count: "1" })).toContain("whole number");
		expect(message({ max: "9007199254740993" })).toContain("too large");
	});
	it("formats and sums up", () => {
		expect(formatNumbers(["1", "2"], "json")).toBe("[1, 2]");
		expect(formatNumbers(["1", "2"], "numbered")).toBe("1. 1\n2. 2");
		expect(summarise(["1", "2", "3", "10"])).toEqual({ sum: "16", mean: "4", median: "2.5", lowest: "1", highest: "10" });
	});
});
