/**
 * Sentence and paragraph boundaries for the counters, the readability checker
 * and the sentence-case tools. Pure functions, no DOM.
 */

export interface TextRange {
	start: number;
	end: number;
}

/** A full stop after these never ends a sentence. */
const NEVER_ENDS = new Set([
	"mr", "mrs", "ms", "dr", "prof", "st", "rev", "hon", "gen", "col", "capt", "lt", "sgt", "gov", "sen", "rep",
	"smt", "shri", "vs", "e.g", "i.e", "eg", "ie", "cf", "viz", "approx", "ca",
]);
/** A full stop after these runs on into a number: "No. 5", "p. 3". */
const BEFORE_NUMBER = new Set(["no", "nos", "p", "pp", "fig", "figs", "vol", "eq"]);
/** A full stop after these ends a sentence only when a capital letter follows. */
const MAY_END = new Set([
	"etc", "a.m", "p.m", "am", "pm", "u.s", "u.k", "inc", "ltd", "co", "corp", "jr", "sr", "ph.d", "dept", "est", "al",
	"jan", "feb", "mar", "apr", "jun", "jul", "aug", "sep", "sept", "oct", "nov", "dec",
]);

const HAS_WORD = /[\p{L}\p{N}]/u;
const BOUNDARY = /([.!?…]+)(["'”’»)\]]*)(?=\s|$)|[。！？।॥]+["'”’」』)\]]*|\n/gu;

function wordBefore(text: string, index: number): string {
	const match = /[\p{L}\p{N}.]+$/u.exec(text.slice(Math.max(0, index - 24), index));
	return match ? match[0].replace(/^\.+/, "") : "";
}

/** First visible letter or digit after a position, skipping spaces, quotes and brackets. */
function nextLetter(text: string, index: number): string {
	const match = /^[\s"'“‘«([\]–—•*-]*([\p{L}\p{N}])/u.exec(text.slice(index, index + 40));
	return match ? match[1] : "";
}

const isLower = (letter: string) => letter !== "" && /\p{Ll}/u.test(letter);

function stopEndsSentence(text: string, at: number, stops: string, closers: string, hasCase: boolean): boolean {
	const next = nextLetter(text, at + stops.length + closers.length);
	if (next === "") return true;
	// "Wait... what" and '"Really?" she asked' run on.
	if (isLower(next) && (stops === "…" || /\.{2,}/.test(stops) || /["”»]/.test(closers))) return false;
	if (stops !== ".") return true;
	const word = wordBefore(text, at);
	const key = word.toLowerCase();
	if (NEVER_ENDS.has(key)) return false;
	if (BEFORE_NUMBER.has(key) && /\d/.test(next)) return false;
	if (MAY_END.has(key)) return hasCase && !isLower(next);
	// Initials such as "J. K. Rowling", but not a sentence ending in "I."
	return !(/^\p{Lu}$/u.test(word) && word !== "I" && !isLower(next));
}

/**
 * Splits text into sentences. A line break ends a sentence too, which keeps
 * headings and list items apart, unless the line stops without punctuation and
 * the next one carries on in lower case, as in text copied from a PDF.
 */
export function splitSentences(text: string): TextRange[] {
	const hasCase = /\p{Ll}/u.test(text);
	const ranges: TextRange[] = [];
	let start = 0;
	const close = (end: number) => {
		const slice = text.slice(start, end);
		if (HAS_WORD.test(slice)) {
			const lead = slice.length - slice.trimStart().length;
			ranges.push({ start: start + lead, end: start + slice.trimEnd().length });
		}
		start = end;
	};
	for (const match of text.matchAll(BOUNDARY)) {
		const end = match.index + match[0].length;
		if (match[0] === "\n") {
			const line = text.slice(start, match.index).trimEnd();
			const wrapped = hasCase && line !== "" && /[\p{L}\p{N},;-]$/u.test(line) && /^[^\S\n]*\p{Ll}/u.test(text.slice(end, end + 20));
			if (!wrapped) close(end);
		} else if (match[1] === undefined || stopEndsSentence(text, match.index, match[1], match[2], hasCase)) {
			close(end);
		}
	}
	close(text.length);
	return ranges;
}

export type ParagraphMode = "line" | "blank";

/**
 * "line": every line with text on it is a paragraph, as in a word processor.
 * "blank": only an empty line starts a new paragraph, for text with hard line breaks.
 */
export function countParagraphs(text: string, mode: ParagraphMode = "line"): number {
	const blocks = text.split(mode === "blank" ? /\r?\n[^\S\n]*(?:\r?\n[^\S\n]*)+/ : /\r?\n/);
	return blocks.filter((block) => block.trim() !== "").length;
}
