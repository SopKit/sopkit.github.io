/** Numbers from 0 up to 1. The same seed text gives the same numbers in every browser. */
export function randomUnit(seed: string): () => number {
	let state = 0;
	if (seed.trim()) {
		// FNV-1a turns the text into a start value, mulberry32 makes the numbers.
		state = 0x811c9dc5;
		for (const byte of new TextEncoder().encode(seed.trim())) state = Math.imul(state ^ byte, 0x01000193);
	} else state = crypto.getRandomValues(new Uint32Array(1))[0];
	return () => {
		state = (state + 0x6d2b79f5) | 0;
		let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
		mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
		return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
	};
}

export const randomInt = (random: () => number, below: number) => Math.floor(random() * below);
