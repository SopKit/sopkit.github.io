/** Picks random words that match the visitor's filters. */
import { cryptoWords, sampleDistinct, type FillWords } from "./secure-int";
import { ADJECTIVES, NOUNS, VERBS } from "./word-lists";

export type WordKind = "any" | "noun" | "verb" | "adjective";
export type WordCase = "lower" | "capital" | "upper";

export const MAX_WORDS = 100;

const POOLS: Record<WordKind, readonly string[]> = {
	any: [...NOUNS, ...VERBS, ...ADJECTIVES],
	noun: NOUNS,
	verb: VERBS,
	adjective: ADJECTIVES,
};

export interface WordRequest {
	kind: WordKind;
	count: string;
	startsWith: string;
	/** "any" or a number of letters range such as "3-4". */
	length: string;
	letterCase: WordCase;
}

export function poolSize(kind: WordKind): number {
	return POOLS[kind].length;
}

export function matchingWords({ kind, startsWith, length }: Pick<WordRequest, "kind" | "startsWith" | "length">): string[] {
	const prefix = startsWith.trim().toLowerCase();
	const [low, high] = length === "any" ? [1, Number.POSITIVE_INFINITY] : length.endsWith("+") ? [Number.parseInt(length, 10), Number.POSITIVE_INFINITY] : length.split("-").map(Number);
	return POOLS[kind].filter((word) => word.startsWith(prefix) && word.length >= low && word.length <= high);
}

export function pickWords(request: WordRequest, fill: FillWords = cryptoWords): { words: string[]; available: number } | { error: string } {
	const count = Number(request.count);
	if (!/^\d+$/.test(request.count.trim()) || count < 1 || count > MAX_WORDS) return { error: `Enter how many words you want, from 1 to ${MAX_WORDS}.` };
	const matches = matchingWords(request);
	if (matches.length === 0) return { error: "No word in the list fits those filters. Try another first letter or length." };
	const words = sampleDistinct(Math.min(count, matches.length), matches.length, fill).map((i) => matches[i]);
	const styled = words.map((word) => (request.letterCase === "upper" ? word.toUpperCase() : request.letterCase === "capital" ? word[0].toUpperCase() + word.slice(1) : word));
	return { words: styled, available: matches.length };
}
