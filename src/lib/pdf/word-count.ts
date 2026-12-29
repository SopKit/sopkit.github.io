/** Counts the words of PDF pages the way a word processor would, although a PDF only stores placed letters. */

export interface TextPiece {
	str?: string;
	hasEOL?: boolean;
}

/** The text of a page as pdf.js hands it out, line by line. Blanks between words are pieces of their own. */
export function pageText(items: readonly TextPiece[]): string {
	return items.map((item) => (typeof item.str === "string" ? item.str + (item.hasEOL ? "\n" : "") : "")).join("");
}

const LIGATURES: Record<string, string> = { "\uFB00": "ff", "\uFB01": "fi", "\uFB02": "fl", "\uFB03": "ffi", "\uFB04": "ffl", "\uFB05": "st", "\uFB06": "st" };

/** Writes joined letters out and puts words that were cut at the end of a line together again. */
export function mendText(text: string): string {
	return text
		.replace(/[\uFB00-\uFB06]/g, (sign) => LIGATURES[sign])
		.replace(/\r\n?/g, "\n")
		// A hyphen before a small letter on the next line comes from line breaking.
		.replace(/(\p{L})[-\u00AD\u2010][ \t]*\n[ \t]*(?=\p{Ll})/gu, "$1")
		// In 2020-\n2021 or well-\nKnown the hyphen belongs there, but it is still one word.
		.replace(/([\p{L}\p{N}][-\u2010])[ \t]*\n[ \t]*(?=[\p{L}\p{N}])/gu, "$1")
		.replace(/\u00AD/g, "");
}

/** Chinese characters and Japanese kana, which are written without blanks. */
const EACH_COUNTS = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu;
/** These languages have words but no blanks between them, so the browser's dictionary splits them. */
const NO_BLANKS = /[\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]+/gu;

type SplitterClass = new (locale: string, options: { granularity: "word" }) => { segment(text: string): Iterable<{ isWordLike?: boolean }> };
const Splitter = (Intl as unknown as { Segmenter?: SplitterClass }).Segmenter;

export interface WordCount {
	words: number;
	/** Characters with single blanks between words. */
	characters: number;
	/** Characters without any blanks. */
	letters: number;
}

/** Everything between two blanks that holds a letter or a digit is one word. */
export function countWords(text: string, splitHyphens = false): WordCount {
	let mended = mendText(text);
	const characters = [...mended.trim().replace(/\s+/g, " ")].length;
	const letters = [...mended.replace(/\s+/g, "")].length;
	let words = 0;
	mended = mended.replace(EACH_COUNTS, () => {
		words++;
		return " ";
	});
	mended = mended.replace(NO_BLANKS, (run) => {
		words += Splitter ? [...new Splitter("th", { granularity: "word" }).segment(run)].filter((part) => part.isWordLike).length : 1;
		return " ";
	});
	if (splitHyphens) mended = mended.replace(/(?<=\p{L})[-\u2010\u2011](?=\p{L})/gu, " ");
	for (const part of mended.split(/\s+/)) if (/[\p{L}\p{N}]/u.test(part)) words++;
	return { words, characters, letters };
}

/** Lines that say the same at the top or bottom of many pages, apart from page numbers. */
export function withoutRunningLines(pages: readonly string[]): string[] {
	const edges = pages.map((page) => {
		const lines = page.split("\n");
		const filled = lines.flatMap((line, index) => (line.trim() ? [index] : []));
		return { lines, at: [...new Set([...filled.slice(0, 2), ...filled.slice(-2)])] };
	});
	const key = (line: string) => line.trim().replace(/\d+/g, "#").replace(/\b[ivxlc]+$/i, "#").replace(/\s+/g, " ");
	const seen = new Map<string, number>();
	for (const { lines, at } of edges) for (const line of new Set(at.map((index) => key(lines[index])))) seen.set(line, (seen.get(line) ?? 0) + 1);
	// Left and right pages often differ, so a third of the pages is enough.
	const enough = Math.max(3, pages.length / 3);
	return edges.map(({ lines, at }) => {
		const drop = new Set(at.filter((index) => (seen.get(key(lines[index])) ?? 0) >= enough));
		return lines.filter((_, index) => !drop.has(index)).join("\n");
	});
}

/** 200 words a minute, a usual figure for reading a text with care. */
export function readingTime(words: number): string {
	const minutes = Math.round(words / 200);
	if (minutes < 1) return "under 1 minute";
	if (minutes < 60) return `about ${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
	const hours = Math.floor(minutes / 60);
	const rest = minutes % 60;
	return `about ${hours} h${rest ? ` ${rest} min` : ""}`;
}
