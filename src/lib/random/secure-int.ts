/**
 * Whole numbers from the browser's cryptographic generator, without modulo
 * bias. A draw is 53 random bits; draws from the incomplete last block are
 * thrown away, so every value below the limit is reached by the same number of
 * draws. Used by the random number, colour, team, word and dice tools.
 */

/** Fills the array with random 32-bit words. Tests pass a fake one. */
export type FillWords = (words: Uint32Array<ArrayBuffer>) => void;

export const cryptoWords: FillWords = (words) => {
	globalThis.crypto.getRandomValues(words);
};

const TWO_53 = 2 ** 53;

/** An integer from 0 to n - 1, each equally likely. n may be up to 2^53. */
export function randomBelow(n: number, fill: FillWords = cryptoWords): number {
	if (!Number.isInteger(n) || n < 1 || n > TWO_53) throw new RangeError("The range must hold between 1 and 2^53 values.");
	if (n === 1) return 0;
	const words = new Uint32Array(2);
	// The largest multiple of n that fits in 53 bits; anything above is redrawn.
	const limit = TWO_53 - (TWO_53 % n);
	for (;;) {
		fill(words);
		const draw = (words[0] >>> 11) * 2 ** 32 + words[1];
		if (draw < limit) return draw % n;
	}
}

/** An integer from min to max, both included. */
export function randomInt(min: number, max: number, fill: FillWords = cryptoWords): number {
	return min + randomBelow(max - min + 1, fill);
}

/**
 * `count` different integers from 0 to n - 1 in random order: the first steps
 * of a Fisher-Yates shuffle, storing only the moved entries so a huge range
 * costs no more than a small one.
 */
export function sampleDistinct(count: number, n: number, fill: FillWords = cryptoWords): number[] {
	if (count > n) throw new RangeError("Cannot draw more different values than the range holds.");
	const moved = new Map<number, number>();
	const out: number[] = [];
	for (let i = 0; i < count; i++) {
		const j = i + randomBelow(n - i, fill);
		out.push(moved.get(j) ?? j);
		moved.set(j, moved.get(i) ?? i);
	}
	return out;
}

/** A shuffled copy: every order is equally likely. */
export function shuffled<T>(items: readonly T[], fill: FillWords = cryptoWords): T[] {
	return sampleDistinct(items.length, items.length, fill).map((i) => items[i]);
}
