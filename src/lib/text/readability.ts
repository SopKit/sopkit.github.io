/**
 * Readability formulas for English prose. Pure functions.
 *
 * Flesch Reading Ease (Flesch, 1948), Flesch-Kincaid Grade Level (Kincaid et
 * al., 1975), Gunning Fog (Gunning, 1952), Coleman-Liau (Coleman and Liau,
 * 1975). Words, sentences and letters are counted; syllables are estimated from
 * spelling, so the first three can differ slightly from a count made by hand.
 */

import { splitSentences } from "./sentences";

const WORD = /(?:\p{L}\.){2,}|[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’-][\p{L}\p{M}\p{N}]+)*/gu;

/** Words the spelling rules get wrong and prose uses often. */
const EXCEPTIONS = new Map<string, number>(Object.entries({
	area: 3, areas: 3, being: 2, business: 2, businesses: 3, colonel: 2, element: 3, ratio: 3, alias: 3, coerce: 2, elements: 3, doing: 2, diet: 2,
	every: 2, everything: 3, everyone: 3, everybody: 4, evening: 2, going: 2, hour: 1, hours: 1, idea: 3, ideas: 3, interest: 2, interesting: 3, interested: 3,
	lion: 2, lions: 2, people: 2, poem: 2, poems: 2, poet: 2, quiet: 2, quietly: 3, real: 1, really: 2, science: 2, seeing: 2, something: 2, sometimes: 2,
	someone: 2, somewhere: 2, therefore: 2, wednesday: 2, whole: 1, society: 4, variety: 4, recipe: 3, recipes: 3, maybe: 2, cafe: 2, fire: 1, fires: 1,
	different: 2, difference: 2, family: 2, several: 2, usually: 3, actually: 3, chocolate: 2, vegetable: 3, vegetables: 3, comfortable: 3, favorite: 2, favourite: 2,
}));

const SEPARATE_VOWELS =
	/(?<![cgstxl])ia(?!ge)|(?<=[^l]l)ia(?=b|n[ct])|(?<![cgstxlnh])io(?!ur)|(?<![cgstx])iu[ms]|(?<=[cgst])i(?:ate|ation|ety)|eo(?![up])|(?<![qg])ua(?:l|te|t)|(?<=[^aeiouqg])u(?:ou|ity)|^re(?:act|al[il]|ass|en|in|us|o)|^(?:re|pro)?crea(?=t(?:[eio]|$))|^coo(?=rd|per|pt)|[aeou]y(?:[aiou]|er|ee)|ying|yo(?!u)|uing|(?<=[bcdfhlmnprstv])ier$|(?<=[^aeiouct])(?<!fr)ie[nt]/g;

/** Estimated syllables in one word (letters only). */
export function countSyllables(word: string): number {
	const letters = word
		.normalize("NFD")
		.replace(/\p{M}/gu, "")
		.toLowerCase()
		.replace(/['’]s$/, "")
		.replace(/[^a-z]/g, "");
	if (letters === "") return 1;
	const known = EXCEPTIONS.get(letters);
	if (known !== undefined) return known;
	if (/n['’]t$/.test(word) && /(?:oes|is|as|id|ould|ave|ad|eed|ight)n$/.test(letters.slice(0, -1))) return countSyllables(letters.slice(0, -2)) + 1;
	let stem = letters;
	// Silent endings: make, makes, called, unique (but not wanted, boxes, table).
	if (/[aeiouy][qg]ues?$/.test(stem)) stem = stem.replace(/ues?$/, "");
	else if (/[^aeiouy]e$/.test(stem) && !/[^aeiouyl]le$/.test(stem)) stem = stem.slice(0, -1);
	else if (/[^aeiouytd]ed$/.test(stem) && !/[^aeiouylr][lr]ed$/.test(stem)) stem = stem.slice(0, -2);
	else if (/[^aeiouy]es$/.test(stem) && !/(?:[cgsxz]|ch|sh)es$/.test(stem) && !/[^aeiouyl]les$/.test(stem)) stem = stem.slice(0, -2);
	// A silent e inside a longer word: movement, careful, homepage, framework.
	stem = stem.replace(/([aeiouy][^aeiouy])e(ment|ful|less|ness|ly|work|ground|pag|nam|book|lin|som|wher|body|thing|tim|sid)/, "$1$2");
	const groups = stem.match(/[aeiouy]+/g)?.length ?? 0;
	// Neighbouring vowels that are said apart: radio, various, actual, player, create.
	const apart = stem.match(SEPARATE_VOWELS)?.length ?? 0;
	const syllabicM = /(?:sm|thm)s?$/.test(letters) ? 1 : 0;
	const swallowed = /ically$/.test(letters) ? 1 : 0;
	return Math.max(1, groups + apart + syllabicM - swallowed);
}

export interface ReadabilityScores {
	fleschReadingEase: number;
	fleschKincaidGrade: number;
	gunningFog: number;
	colemanLiau: number;
}

export interface TextTotals {
	words: number;
	sentences: number;
	syllables: number;
	letters: number;
	/** Words of three or more syllables, by Gunning's rules. */
	complexWords: number;
}

/** The four published formulas, from totals counted by hand or by `analyseText`. */
export function scoresFromTotals({ words, sentences, syllables, letters, complexWords }: TextTotals): ReadabilityScores {
	const wordsPerSentence = words / sentences;
	const syllablesPerWord = syllables / words;
	return {
		fleschReadingEase: 206.835 - 1.015 * wordsPerSentence - 84.6 * syllablesPerWord,
		fleschKincaidGrade: 0.39 * wordsPerSentence + 11.8 * syllablesPerWord - 15.59,
		gunningFog: 0.4 * (wordsPerSentence + (100 * complexWords) / words),
		colemanLiau: 0.0588 * ((letters / words) * 100) - 0.296 * ((sentences / words) * 100) - 15.8,
	};
}

/**
 * Gunning leaves out names, hyphenated compounds and words that only reach
 * three syllables through -es, -ed or -ing.
 */
function isComplex(word: string, isFirst: boolean): boolean {
	if (word.includes("-") || (!isFirst && /^\p{Lu}/u.test(word))) return false;
	const syllables = countSyllables(word);
	if (syllables < 3) return false;
	if (syllables > 3) return true;
	const stem = word.toLowerCase().replace(/(?:es|ed|ing)$/, "");
	return stem === word.toLowerCase() || countSyllables(stem) >= 3;
}

export interface SentenceInfo {
	text: string;
	words: number;
}

export interface Analysis {
	totals: TextTotals;
	scores: ReadabilityScores;
	/** Longest first. */
	longestSentences: SentenceInfo[];
	/** Words of three or more syllables with how often they occur, most frequent first. */
	hardWords: { word: string; count: number; syllables: number }[];
}

/** Null when the text has no Latin letters: the formulas were made for English. */
export function analyseText(text: string): Analysis | null {
	if (!/\p{Script=Latin}/u.test(text)) return null;
	const totals: TextTotals = { words: 0, sentences: 0, syllables: 0, letters: 0, complexWords: 0 };
	const sentences: SentenceInfo[] = [];
	const hard = new Map<string, { word: string; count: number; syllables: number }>();
	for (const { start, end } of splitSentences(text)) {
		const sentence = text.slice(start, end);
		const words = sentence.match(WORD) ?? [];
		if (words.length === 0) continue;
		totals.sentences++;
		totals.words += words.length;
		sentences.push({ text: sentence.replace(/\s+/g, " "), words: words.length });
		words.forEach((word, index) => {
			const parts = word.split("-").filter(Boolean);
			totals.syllables += parts.reduce((sum, part) => sum + countSyllables(part), 0);
			totals.letters += word.match(/[\p{L}\p{N}]/gu)?.length ?? 0;
			if (!isComplex(word, index === 0)) return;
			totals.complexWords++;
			const key = word.toLowerCase();
			const entry = hard.get(key) ?? { word: key, count: 0, syllables: countSyllables(word) };
			entry.count++;
			hard.set(key, entry);
		});
	}
	if (totals.words === 0) return null;
	return {
		totals,
		scores: scoresFromTotals(totals),
		longestSentences: sentences.sort((a, b) => b.words - a.words),
		hardWords: [...hard.values()].sort((a, b) => b.count - a.count || b.syllables - a.syllables),
	};
}

/** Flesch's bands for Reading Ease with the school level usually given for each. */
export function readingEaseBand(score: number): { label: string; level: string } {
	if (score >= 90) return { label: "Very easy", level: "5th grade, about age 10 to 11" };
	if (score >= 80) return { label: "Easy", level: "6th grade" };
	if (score >= 70) return { label: "Fairly easy", level: "7th grade" };
	if (score >= 60) return { label: "Plain English", level: "8th to 9th grade" };
	if (score >= 50) return { label: "Fairly difficult", level: "10th to 12th grade" };
	if (score >= 30) return { label: "Difficult", level: "college" };
	if (score >= 10) return { label: "Very difficult", level: "college graduate" };
	return { label: "Extremely difficult", level: "professional" };
}
