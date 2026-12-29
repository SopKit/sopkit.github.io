import { describe, expect, it } from "bun:test";
import { splitByOrder, splitCents, splitEvenly } from "@/lib/calculators/tip";

const paid = (shares: { people: number; amount: number }[]) => shares.reduce((a, s) => a + Math.round(s.amount * 100) * s.people, 0);

describe("even split", () => {
	it("gives 18% on 50 for two people", () => {
		const r = splitEvenly(50, 18, 2);
		expect(r.tip).toBe(9);
		expect(r.total).toBe(59);
		expect(r.shares).toEqual([{ people: 2, amount: 29.5 }]);
	});
	it("shares out the odd cents instead of losing them", () => {
		expect(splitCents(10000, 3)).toEqual([
			{ people: 1, amount: 33.34 },
			{ people: 2, amount: 33.33 },
		]);
		const r = splitEvenly(86.4, 18, 4);
		expect(r.total).toBe(101.95);
		expect(r.shares).toEqual([
			{ people: 3, amount: 25.49 },
			{ people: 1, amount: 25.48 },
		]);
	});
	it("always adds up for any size of group", () => {
		for (let n = 1; n <= 40; n++) {
			const r = splitEvenly(137.77, 17.5, n);
			expect(paid(r.shares)).toBe(Math.round(r.total * 100));
		}
	});
	it("rounds up and puts the difference in the tip", () => {
		const total = splitEvenly(86.4, 18, 3, "total");
		expect(total.total).toBe(102);
		expect(total.tip).toBe(15.6);
		const share = splitEvenly(86.4, 18, 4, "share");
		expect(share.shares).toEqual([{ people: 4, amount: 26 }]);
		expect(share.tip).toBe(17.6);
		expect(share.effectivePercent).toBeCloseTo(20.37, 2);
	});
	it("leaves tax out of the tip when asked", () => {
		const r = splitEvenly(108, 20, 1, "none", 8);
		expect(r.tip).toBe(20);
		expect(r.total).toBe(128);
	});
});

describe("split by order", () => {
	it("shares tax and tip in proportion and adds up", () => {
		// 60 of food, 6 tax, 20% tip = 12, so 18 of extras: 30% on top of each order.
		const r = splitByOrder([10, 20, 30], 6, 20);
		expect(r.total).toBe(78);
		expect(r.shares.map((s) => s.pays)).toEqual([13, 26, 39]);
	});
	it("does not lose a cent on awkward amounts", () => {
		const r = splitByOrder([18.5, 24, 12.75], 4.5, 18);
		const sum = r.shares.reduce((a, s) => a + Math.round(s.pays * 100), 0);
		expect(sum).toBe(Math.round(r.total * 100));
		expect(r.food).toBe(55.25);
		expect(r.tip).toBe(9.95);
		expect(r.total).toBe(69.7);
	});
});
