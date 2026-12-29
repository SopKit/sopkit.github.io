// Word and phrase counts for the keyword density checker.

import { splitText } from "./text-width";

const STOP_WORDS = new Set(
	"a about after all also am an and any are as at be because been before being between both but by can could did do does doing down during each few for from further had has have having he her here hers him his how i if in into is it its itself just me more most my no nor not now of off on once only or other our out over own same she should so some such than that the their them then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours don't can't isn't aren't it's you're we're i'm that's doesn't didn't won't".split(
		" ",
	),
);

export const isCommonWord = (word: string) => STOP_WORDS.has(word) || /^\d$/.test(word);

/** Lower-case words, grouped by sentence so a phrase never runs across a full stop. Hyphens separate words. */
export function sentencesOf(text: string): string[][] {
	const clean = text.normalize("NFC").replace(/[’ʼ]/g, "'").toLowerCase();
	return clean
		.split(/[.!?।。！？;:]+(?=\s|$)|[。！？।\n\r]+/)
		.map((sentence) => {
			if (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Khmer}\p{Script=Lao}]/u.test(sentence)) {
				// These scripts do not put spaces between words.
				const parts = splitText(sentence, "word");
				if (parts) return parts.filter((part) => part.isWordLike).map((part) => part.segment);
			}
			// \p{M} keeps Hindi vowel signs attached to their letters.
			return sentence.match(/[\p{L}\p{M}\p{N}]+(?:['.,][\p{L}\p{M}\p{N}]+)*/gu) ?? [];
		})
		.filter((words) => words.length > 0);
}

export interface PhraseCount {
	phrase: string;
	count: number;
	/** Occurrences for every 100 words of text. */
	density: number;
}

export interface DensityReport {
	totalWords: number;
	uniqueWords: number;
	/** Null when no keyword was typed. */
	focus: (PhraseCount & { words: number; firstAt: number | null }) | null;
	top: { 1: PhraseCount[]; 2: PhraseCount[]; 3: PhraseCount[] };
}

export function densityReport(text: string, keyword: string, hideCommon: boolean, limit = 15): DensityReport {
	const sentences = sentencesOf(text);
	const totalWords = sentences.reduce((sum, words) => sum + words.length, 0);
	const density = (count: number) => (totalWords ? (count / totalWords) * 100 : 0);

	const wanted = sentencesOf(keyword).flat();
	let focus: DensityReport["focus"] = null;
	if (wanted.length) {
		let count = 0;
		let firstAt: number | null = null;
		let offset = 0;
		for (const words of sentences) {
			for (let i = 0; i + wanted.length <= words.length; i++) {
				if (wanted.every((word, j) => words[i + j] === word)) {
					count++;
					firstAt ??= offset + i + 1;
					// "tea tea tea" holds "tea tea" once, not twice.
					i += wanted.length - 1;
				}
			}
			offset += words.length;
		}
		focus = { phrase: wanted.join(" "), count, density: density(count), words: wanted.length, firstAt };
	}

	const rank = (size: 1 | 2 | 3): PhraseCount[] => {
		const counts = new Map<string, number>();
		for (const words of sentences) {
			for (let i = 0; i + size <= words.length; i++) {
				const part = words.slice(i, i + size);
				if (hideCommon && (isCommonWord(part[0]) || isCommonWord(part[size - 1]))) continue;
				const phrase = part.join(" ");
				counts.set(phrase, (counts.get(phrase) ?? 0) + 1);
			}
		}
		return [...counts]
			.filter(([, count]) => size === 1 || count > 1)
			.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
			.slice(0, limit)
			.map(([phrase, count]) => ({ phrase, count, density: density(count) }));
	};

	return { totalWords, uniqueWords: new Set(sentences.flat()).size, focus, top: { 1: rank(1), 2: rank(2), 3: rank(3) } };
}
