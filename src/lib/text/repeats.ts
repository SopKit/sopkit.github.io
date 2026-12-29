/** Doubled words, word counts and repeated phrases. Works on any script. */

// Marks belong to the word: without \p{M} every Hindi vowel sign would split it.
const WORD = /[\p{L}\p{M}\p{N}\u200c\u200d]+(?:['’][\p{L}\p{M}\p{N}]+)*/gu;

/** Frequent English function words, hidden from the count list on request. */
export const COMMON_WORDS: ReadonlySet<string> = new Set(
	(
		"a an the and or but nor so if then than as at by for from in into of off on onto out over to up with without " +
		"i me my we us our you your he him his she her it its they them their this that these those who whom which what " +
		"am is are was were be been being do does did have has had will would shall should can could may might must " +
		"not no there here when where how why all any some each also just about " +
		"i'm i've i'll you're it's that's don't doesn't didn't isn't aren't wasn't can't won't"
	).split(" "),
);

function key(word: string): string {
	return word.normalize("NFC").toLowerCase().replace(/’/g, "'");
}

export function wordCounts(
	text: string,
	{ minimum = 2, hideCommon = false }: { minimum?: number; hideCommon?: boolean } = {},
): { word: string; count: number }[] {
	const counts = new Map<string, number>();
	for (const match of text.matchAll(WORD)) {
		const word = key(match[0]);
		if (hideCommon && COMMON_WORDS.has(word)) continue;
		counts.set(word, (counts.get(word) ?? 0) + 1);
	}
	return [...counts]
		.filter(([, count]) => count >= minimum)
		.sort((a, b) => b[1] - a[1])
		.map(([word, count]) => ({ word, count }));
}

export interface DoubledWord {
	/** As written, "the the". */
	words: string;
	line: number;
	/** The words around it, for finding the place. */
	context: string;
}

/** The same word twice in a row with only spaces or one line break between. */
export function doubledWords(text: string): DoubledWord[] {
	const found: DoubledWord[] = [];
	let previous: { key: string; start: number; end: number } | null = null;
	let line = 1;
	let counted = 0;
	const gap = /^(?:[^\S\n]|\n(?!\s*\n))+$/;
	for (const match of text.matchAll(WORD)) {
		const start = match.index;
		const end = start + match[0].length;
		const current = key(match[0]);
		if (previous && previous.key === current && gap.test(text.slice(previous.end, start))) {
			for (; counted < previous.start; counted++) if (text[counted] === "\n") line++;
			const from = Math.max(0, previous.start - 24);
			const to = Math.min(text.length, end + 24);
			const before = text.slice(from, previous.start).replace(/^\S*\s/, from > 0 ? "" : "$&");
			const after = text.slice(end, to).replace(/\s\S*$/, to < text.length ? "" : "$&");
			found.push({
				words: text.slice(previous.start, end).replace(/\s+/g, " "),
				line,
				context: `${from > 0 ? "…" : ""}${before}${text.slice(previous.start, end)}${after}${to < text.length ? "…" : ""}`.replace(/\s+/g, " ").trim(),
			});
		}
		previous = { key: current, start, end };
	}
	return found;
}

export interface RepeatedPhrase {
	phrase: string;
	words: number;
	count: number;
}

const LONGEST = 40;

/**
 * Phrases of at least `shortest` words that occur `minimum` times or more.
 * A phrase never runs past the end of a sentence or paragraph. A shorter
 * phrase is left out when a longer one contains it equally often, so one
 * repeated sentence is one result and not a dozen overlapping pieces.
 */
export function repeatedPhrases(text: string, shortest: number, minimum = 2): RepeatedPhrase[] {
	const words: string[] = [];
	/** End index (exclusive) of the sentence each word belongs to. */
	const ends: number[] = [];
	for (const sentence of text.split(/[.!?;:…।॥。！？؟]+(?=\s|$|["'”’)])|[।॥。！？]|\r?\n\s*\n/u)) {
		const start = words.length;
		for (const match of sentence.matchAll(WORD)) words.push(key(match[0]));
		for (let i = start; i < words.length; i++) ends.push(words.length);
	}

	const results: RepeatedPhrase[] = [];
	const group = (positions: Iterable<number>, size: number) => {
		const groups = new Map<string, number[]>();
		for (const at of positions) {
			if (at + size > ends[at]) continue;
			const phrase = words.slice(at, at + size).join(" ");
			const list = groups.get(phrase);
			if (list) list.push(at);
			else groups.set(phrase, [at]);
		}
		for (const [phrase, list] of groups) if (list.length < minimum) groups.delete(phrase);
		return groups;
	};

	let current = group(words.keys(), shortest);
	for (let size = shortest; current.size && size <= LONGEST; size++) {
		const longer = size < LONGEST ? group([...current.values()].flat().sort((a, b) => a - b), size + 1) : new Map<string, number[]>();
		const covered = new Map<string, number>();
		for (const [phrase, list] of longer) {
			const cut = phrase.indexOf(" ");
			const last = phrase.lastIndexOf(" ");
			for (const part of [phrase.slice(0, last), phrase.slice(cut + 1)]) {
				covered.set(part, Math.max(covered.get(part) ?? 0, list.length));
			}
		}
		for (const [phrase, list] of current) {
			if ((covered.get(phrase) ?? 0) < list.length) results.push({ phrase, words: size, count: list.length });
		}
		current = longer;
	}
	return results.sort((a, b) => b.count - a.count || b.words - a.words);
}
