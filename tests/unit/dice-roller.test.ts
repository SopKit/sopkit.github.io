import { describe, expect, it } from "bun:test";
import { chanceAtLeast, notation, parseDice, rollDice, rollRange, type DiceRequest } from "@/lib/random/dice";
import type { FillWords } from "@/lib/random/secure-int";

const dice = (count: number, sides: number, modifier = 0, keep: DiceRequest["keep"] = "all"): DiceRequest => ({ count, sides, modifier, keep });
/** Makes the dice show these faces. */
const show = (faces: number[]): FillWords => {
	let i = 0;
	return (words) => {
		words[0] = 0;
		words[1] = faces[i++] - 1;
	};
};

describe("rolling", () => {
	it("adds the dice and the modifier", () => {
		expect(rollDice(dice(2, 6, 3), show([4, 5]))).toMatchObject({ rolls: [4, 5], total: 12 });
	});
	it("keeps one die for advantage and disadvantage", () => {
		expect(rollDice(dice(2, 20, 5, "highest"), show([7, 18]))).toMatchObject({ kept: [false, true], total: 23 });
		expect(rollDice(dice(2, 20, 5, "lowest"), show([7, 18]))).toMatchObject({ kept: [true, false], total: 12 });
		expect(rollDice(dice(2, 20, 0, "highest"), show([9, 9])).kept).toEqual([true, false]);
	});
	it("never leaves the die", () => {
		const faces = new Set(rollDice(dice(100, 4)).rolls.concat(rollDice(dice(100, 4)).rolls));
		expect([...faces].sort()).toEqual([1, 2, 3, 4]);
	});
	it("checks input", () => {
		expect(parseDice("2", "6", "", "all")).toEqual(dice(2, 6));
		for (const [c, s, m] of [["0", "6", "0"], ["101", "6", "0"], ["2", "1", "0"], ["2", "6", "x"], ["1.5", "6", "0"]]) expect(parseDice(c, s, m, "all")).toHaveProperty("error");
	});
	it("writes the notation", () => {
		expect(notation(dice(2, 6, 3))).toBe("2d6 + 3");
		expect(notation(dice(2, 20, -1, "highest"))).toBe("2d20 keep highest - 1");
	});
});

describe("odds", () => {
	it("matches the 36 outcomes of two dice", () => {
		expect(chanceAtLeast(dice(2, 6), 7)).toBeCloseTo(21 / 36, 12);
		expect(chanceAtLeast(dice(2, 6), 12)).toBeCloseTo(1 / 36, 12);
		expect(chanceAtLeast(dice(2, 6), 2)).toBeCloseTo(1, 12);
		expect(chanceAtLeast(dice(2, 6), 13)).toBe(0);
		expect(rollRange(dice(2, 6, 3))).toEqual({ low: 5, high: 15, average: 10 });
	});
	it("matches a count of all 400 pairs for advantage", () => {
		let sum = 0;
		let eleven = 0;
		for (let a = 1; a <= 20; a++) for (let b = 1; b <= 20; b++) {
			sum += Math.max(a, b);
			if (Math.max(a, b) >= 11) eleven++;
		}
		expect(rollRange(dice(2, 20, 0, "highest")).average).toBeCloseTo(sum / 400, 12); // 13.825
		expect(chanceAtLeast(dice(2, 20, 0, "highest"), 11)).toBeCloseTo(eleven / 400, 12); // 75%
		expect(rollRange(dice(2, 20, 0, "lowest")).average).toBeCloseTo(7.175, 12);
		expect(chanceAtLeast(dice(2, 20, 0, "lowest"), 11)).toBeCloseTo(0.25, 12);
	});
});
