/** Dice rolls, totals and exact odds for the Dice Roller. */
import { cryptoWords, randomInt, type FillWords } from "./secure-int";

export const DICE_SIDES = [4, 6, 8, 10, 12, 20, 100] as const;
export const MAX_DICE = 100;
export const MAX_SIDES = 1000;
export const MAX_MODIFIER = 1000;

export type Keep = "all" | "highest" | "lowest";

export interface DiceRequest {
	count: number;
	sides: number;
	modifier: number;
	keep: Keep;
}

export interface DiceRoll extends DiceRequest {
	rolls: number[];
	/** Same length as rolls: false for a die dropped by "keep highest/lowest". */
	kept: boolean[];
	total: number;
}

function wholeNumber(raw: string, low: number, high: number): number | null {
	const n = Number(raw);
	return /^[+-]?\d+$/.test(raw.trim()) && n >= low && n <= high ? n : null;
}

export function parseDice(count: string, sides: string, modifier: string, keep: Keep): DiceRequest | { error: string } {
	const n = wholeNumber(count, 1, MAX_DICE);
	if (n === null) return { error: `Enter 1 to ${MAX_DICE} dice.` };
	const s = wholeNumber(sides, 2, MAX_SIDES);
	if (s === null) return { error: `Enter a die with 2 to ${MAX_SIDES} sides.` };
	const m = modifier.trim() === "" ? 0 : wholeNumber(modifier, -MAX_MODIFIER, MAX_MODIFIER);
	if (m === null) return { error: `Enter a whole-number modifier from -${MAX_MODIFIER} to ${MAX_MODIFIER}, or leave it at 0.` };
	return { count: n, sides: s, modifier: m, keep };
}

export function rollDice(request: DiceRequest, fill: FillWords = cryptoWords): DiceRoll {
	const rolls = Array.from({ length: request.count }, () => randomInt(1, request.sides, fill));
	const best = request.keep === "highest" ? rolls.indexOf(Math.max(...rolls)) : request.keep === "lowest" ? rolls.indexOf(Math.min(...rolls)) : -1;
	const kept = rolls.map((_, i) => request.keep === "all" || i === best);
	const total = rolls.reduce((sum, roll, i) => sum + (kept[i] ? roll : 0), 0) + request.modifier;
	return { ...request, rolls, kept, total };
}

export function notation({ count, sides, modifier, keep }: DiceRequest): string {
	const suffix = keep === "highest" ? " keep highest" : keep === "lowest" ? " keep lowest" : "";
	return `${count}d${sides}${suffix}${modifier ? (modifier > 0 ? ` + ${modifier}` : ` - ${-modifier}`) : ""}`;
}

/** Smallest, largest and long-run average total of a request. */
export function rollRange({ count, sides, modifier, keep }: DiceRequest): { low: number; high: number; average: number } {
	if (keep === "all") return { low: count + modifier, high: count * sides + modifier, average: (count * (sides + 1)) / 2 + modifier };
	// E[max of n dice] = sum over k of P(max >= k); the minimum mirrors it.
	let highest = 0;
	for (let k = 1; k <= sides; k++) highest += 1 - ((k - 1) / sides) ** count;
	return { low: 1 + modifier, high: sides + modifier, average: (keep === "highest" ? highest : sides + 1 - highest) + modifier };
}

/** Chance of rolling this total or more. Null when count x sides is over 4,000, where the exact table gets slow. */
export function chanceAtLeast(request: DiceRequest, total: number): number | null {
	const { count, sides, modifier, keep } = request;
	const need = total - modifier;
	if (keep === "highest") return need <= 1 ? 1 : need > sides ? 0 : 1 - ((need - 1) / sides) ** count;
	if (keep === "lowest") return need <= 1 ? 1 : need > sides ? 0 : ((sides - need + 1) / sides) ** count;
	if (count * sides > 4000) return null;
	let odds = [1];
	for (let die = 0; die < count; die++) {
		const next = new Array<number>(odds.length + sides).fill(0);
		odds.forEach((p, sum) => {
			for (let face = 1; face <= sides; face++) next[sum + face] += p / sides;
		});
		odds = next;
	}
	return Math.min(1, odds.reduce((sum, p, value) => sum + (value >= need ? p : 0), 0));
}
