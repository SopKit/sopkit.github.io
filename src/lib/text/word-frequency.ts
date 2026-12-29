/** Counts words and short phrases in any script. */

import { COMMON_WORDS } from "./repeats";

// Marks belong to the word: without \p{M} every Hindi vowel sign would split it. A hyphen inside a word joins it.
const WORD = /[\p{L}\p{M}\p{N}\u200c\u200d]+(?:['’.,\-](?=[\p{L}\p{N}])[\p{L}\p{M}\p{N}\u200c\u200d]+)*/gu;
/** Dots and commas only belong to numbers such as 1,000 and 2.5. */
const pieces = (word: string) => (/^[\d.,]+$/.test(word) ? [word] : word.split(/[.,]/));

export interface FrequencyOptions {
	/** Words in a phrase. */
	size?: number;
	minimum?: number;
	hideCommon?: boolean;
	hideNumbers?: boolean;
	matchCase?: boolean;
	hide?: string[];
}

export interface Frequency {
	items: { phrase: string; count: number }[];
	/** All words, and how many of them differ. */
	words: number;
	different: number;
	/** All words, or all phrases of the chosen size: the whole of which each share is a part. */
	total: number;
}

export function countPhrases(text: string, { size = 1, minimum = 1, hideCommon = false, hideNumbers = false, matchCase = false, hide = [] }: FrequencyOptions = {}): Frequency {
	const fold = (word: string) => {
		const plain = word.normalize("NFC").replace(/’/g, "'");
		return matchCase ? plain : plain.toLowerCase();
	};
	const hidden = new Set(hide.map((word) => word.normalize("NFC").toLowerCase().replace(/’/g, "'")));
	const isHidden = (word: string) => {
		const small = word.toLowerCase();
		return (hideCommon && COMMON_WORDS.has(small)) || hidden.has(small) || (hideNumbers && /^[\p{N}.,-]+$/u.test(small));
	};
	const all = new Set<string>();
	const counts = new Map<string, number>();
	let words = 0;
	let total = 0;
	// A phrase does not run past the end of a sentence.
	for (const sentence of text.split(/[!?;:…।॥。！？؟()[\]{}"“”]+|\.(?!\d)|\r?\n\s*\n/u)) {
		const list: string[] = [];
		for (const match of sentence.matchAll(WORD)) for (const piece of pieces(match[0])) if (piece) list.push(fold(piece));
		words += list.length;
		for (const word of list) all.add(word);
		for (let i = 0; i + size <= list.length; i++) {
			total++;
			const group = list.slice(i, i + size);
			if (size === 1 ? isHidden(group[0]) : isHidden(group[0]) || isHidden(group[size - 1])) continue;
			const phrase = group.join(" ");
			counts.set(phrase, (counts.get(phrase) ?? 0) + 1);
		}
	}
	const items = [...counts].filter(([, count]) => count >= minimum).map(([phrase, count]) => ({ phrase, count }));
	const collator = new Intl.Collator("en");
	items.sort((a, b) => b.count - a.count || collator.compare(a.phrase, b.phrase));
	return { items, words, different: all.size, total };
}
