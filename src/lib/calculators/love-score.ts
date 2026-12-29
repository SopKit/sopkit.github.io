/** A made-up score for the love calculator game. The same two names give the same number in either order. */
export interface LoveScore {
	score: number;
	romance: number;
	communication: number;
	loyalty: number;
	humor: number;
}

const clean = (name: string) => name.normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim();

export function loveScore(a: string, b: string): LoveScore {
	const joined = [clean(a), clean(b)].sort().join("");
	let sum = 0;
	for (let i = 0; i < joined.length; i++) sum += joined.charCodeAt(i) * (i + 1);
	return {
		score: (sum % 46) + 55,
		romance: ((sum * 3) % 36) + 65,
		communication: ((sum * 7) % 36) + 65,
		loyalty: ((sum * 11) % 31) + 70,
		humor: ((sum * 13) % 41) + 60,
	};
}
