/**
 * Counting, search and find-and-replace for the online notepad.
 * Pure functions: no DOM, no storage.
 */

export interface TextCounts {
	words: number;
	/** Unicode code points, line breaks included. */
	characters: number;
	charactersNoSpaces: number;
	/** Lines separated by a line break. Visual wrapping does not count. */
	lines: number;
}

export interface TextMatch {
	start: number;
	end: number;
}

/** Scripts written without spaces between words. */
const UNSPACED_SCRIPT =
	/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;
const HAS_LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

interface WordSegmenter {
	segment(input: string): Iterable<{ segment: string; isWordLike?: boolean }>;
}

let cachedSegmenter: WordSegmenter | null | undefined;

function wordSegmenter(): WordSegmenter | null {
	if (cachedSegmenter === undefined) {
		const Segmenter = (Intl as unknown as { Segmenter?: new (locale?: string, options?: object) => WordSegmenter })
			.Segmenter;
		cachedSegmenter = Segmenter ? new Segmenter(undefined, { granularity: "word" }) : null;
	}
	return cachedSegmenter;
}

/**
 * Words are runs of non-space characters holding at least one letter or digit,
 * so "state-of-the-art" is one word and a lone dash is none. Chinese, Japanese,
 * Thai, Lao, Khmer and Burmese runs are split by the browser's own dictionary.
 */
export function countWords(text: string): number {
	let words = 0;
	for (const [run] of text.matchAll(/\S+/gu)) {
		if (!HAS_LETTER_OR_DIGIT.test(run)) continue;
		const segmenter = UNSPACED_SCRIPT.test(run) ? wordSegmenter() : null;
		if (!segmenter) {
			words++;
			continue;
		}
		for (const part of segmenter.segment(run)) if (part.isWordLike) words++;
	}
	return words;
}

/** Counts code points, so an emoji such as 😀 is one character and not two. */
export function countCodePoints(text: string): number {
	let count = text.length;
	for (let i = 0; i < text.length - 1; i++) {
		const high = text.charCodeAt(i);
		if (high < 0xd800 || high > 0xdbff) continue;
		const low = text.charCodeAt(i + 1);
		if (low >= 0xdc00 && low <= 0xdfff) {
			count--;
			i++;
		}
	}
	return count;
}

export function countText(text: string): TextCounts {
	let lines = text === "" ? 0 : 1;
	for (let i = text.indexOf("\n"); i !== -1; i = text.indexOf("\n", i + 1)) lines++;
	return {
		words: countWords(text),
		characters: countCodePoints(text),
		charactersNoSpaces: countCodePoints(text.replace(/\s+/gu, "")),
		lines,
	};
}

function literalPattern(query: string, matchCase: boolean): RegExp {
	// A regular expression keeps offsets exact; lower-casing both sides can
	// change the length of the text (Turkish İ becomes two code units).
	return new RegExp(query.replace(/[\\^$.*+?()[\]{}|/]/g, "\\$&"), matchCase ? "gu" : "giu");
}

/** Every non-overlapping occurrence of a plain-text query, in order. */
export function findMatches(text: string, query: string, matchCase = false): TextMatch[] {
	if (query === "") return [];
	const matches: TextMatch[] = [];
	for (const m of text.matchAll(literalPattern(query, matchCase))) {
		matches.push({ start: m.index, end: m.index + m[0].length });
	}
	return matches;
}

/** The match to show for a caret position: the first at or after it, else the first of all. */
export function matchIndexFrom(matches: TextMatch[], position: number): number {
	if (matches.length === 0) return -1;
	const next = matches.findIndex((m) => m.start >= position);
	return next === -1 ? 0 : next;
}

/** Replaces the given ranges with literal text ("$&" has no special meaning). */
export function replaceMatches(text: string, matches: TextMatch[], replacement: string): string {
	let out = "";
	let from = 0;
	for (const { start, end } of matches) {
		out += text.slice(from, start) + replacement;
		from = end;
	}
	return out + text.slice(from);
}

export interface SearchHit {
	id: string;
	/** Text around the first hit in the body, else the start of the note below its title. */
	snippet: string;
}

function oneLine(text: string): string {
	return text.replace(/\s+/gu, " ").trim();
}

/** Notes whose title or text contains every word of the query, in the given order. */
export function searchNotes(notes: { id: string; title: string; text: string }[], query: string): SearchHit[] {
	const terms = query.split(/\s+/u).filter(Boolean);
	const hits: SearchHit[] = [];
	for (const note of notes) {
		let first = -1;
		const matchesAll = terms.every((term) => {
			const pattern = literalPattern(term, false);
			const at = note.text.search(pattern);
			if (at !== -1 && (first === -1 || at < first)) first = at;
			return at !== -1 || note.title.search(pattern) !== -1;
		});
		if (!matchesAll) continue;
		const from = Math.max(0, first - 24);
		let body = note.text.slice(from, from + 200);
		// An untitled note is listed by its first line; do not show that twice.
		if (first === -1 && !note.title.trim()) body = body.trimStart().replace(/^[^\n]*/u, "");
		hits.push({ id: note.id, snippet: `${from > 0 ? "…" : ""}${oneLine(body)}` });
	}
	return hits;
}
