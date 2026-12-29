/**
 * The name wheel. The winner is drawn first, with the browser's cryptographic
 * generator; the turn is then worked out so that the wheel stops on it. What
 * the animation does can therefore never change the odds.
 *
 * Angles are degrees clockwise from the pointer at three o'clock, which is
 * also how CSS turns things. Slice i of n covers [i, i + 1) x 360 / n.
 */
import { cryptoWords, randomBelow, sampleDistinct, shuffled, type FillWords } from "./secure-int";
import { parseNames } from "./teams";

export const MAX_WHEEL = 500;
export const MAX_LIST = 10_000;

const mod360 = (degrees: number) => ((degrees % 360) + 360) % 360;

/** Which slice the pointer is on when a wheel of n slices is turned by `rotation`. */
export function sliceAt(rotation: number, n: number): number {
	return Math.min(n - 1, Math.floor((mod360(-rotation) / 360) * n));
}

export interface Spin {
	winner: number;
	/** Where the wheel must be turned to, always further than `from`. */
	rotation: number;
}

/** Draws a winner and the turn that shows it. The stop is at least a tenth of a slice away from its edges. */
export function planSpin(n: number, from: number, turns: number, fill: FillWords = cryptoWords): Spin {
	const winner = randomBelow(n, fill);
	const within = 0.1 + (randomBelow(8001, fill) / 8000) * 0.8;
	const target = mod360(-((winner + within) * 360) / n);
	return { winner, rotation: from + turns * 360 + mod360(target - from) };
}

/** Fast at first, then a long slow end. t from 0 to 1. */
export const easeOut = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 4;

/** SVG path of slice i of n on a circle with the given radius around 0,0. */
export function slicePath(i: number, n: number, radius: number): string {
	const at = (k: number) => {
		const angle = (2 * Math.PI * k) / n;
		return `${(radius * Math.cos(angle)).toFixed(3)} ${(radius * Math.sin(angle)).toFixed(3)}`;
	};
	if (n === 1) return `M ${radius} 0 A ${radius} ${radius} 0 1 1 ${-radius} 0 A ${radius} ${radius} 0 1 1 ${radius} 0 Z`;
	return `M 0 0 L ${at(i)} A ${radius} ${radius} 0 0 1 ${at(i + 1)} Z`;
}

/** Colour index for slice i, so that neighbours differ, also where the last slice meets the first. */
export function sliceColour(i: number, n: number, colours: number): number {
	return i === n - 1 && n > 1 && i % colours === 0 ? 3 : i % colours;
}

/** The list without its entry number `index`, leaving every other line as it was typed. */
export function withoutEntry(raw: string, index: number): string {
	let seen = -1;
	return raw
		.split(/\r?\n/)
		.filter((line) => parseNames(line).length === 0 || ++seen !== index)
		.join("\n");
}

/** Several different entries in the order they were drawn, or why that is not possible. */
export function drawSeveral(entries: readonly string[], count: string, fill: FillWords = cryptoWords): { drawn: string[] } | { error: string } {
	if (entries.length === 0) return { error: "Enter at least one name, one per line." };
	if (entries.length > MAX_LIST) return { error: `Enter ${MAX_LIST.toLocaleString("en-US")} lines or fewer.` };
	const n = Number(count);
	if (!/^\d+$/.test(count.trim()) || n < 1) return { error: "Enter how many to draw as a whole number, 1 or more." };
	if (n > entries.length) return { error: `You asked for ${n.toLocaleString("en-US")} but the list has ${entries.length.toLocaleString("en-US")}.` };
	return { drawn: sampleDistinct(n, entries.length, fill).map((i) => entries[i]) };
}

export { parseNames, shuffled };
