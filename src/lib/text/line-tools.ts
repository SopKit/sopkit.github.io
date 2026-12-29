/**
 * Pure line-by-line text operations behind the Remove Duplicate Lines, Line
 * Sorter, Remove Line Breaks, Remove Empty Lines, Remove Extra Spaces and
 * Shuffle Lines pages. No DOM access.
 */

/** Zero-width characters that make a line look empty when it is not. */
const INVISIBLE = "\\u200B-\\u200D\\u2060\\uFEFF";
const VISIBLE = new RegExp(`[^\\s${INVISIBLE}]`, "u");

/**
 * Splits on Windows (\r\n), Unix (\n), old Mac (\r) and Unicode line breaks.
 * One line break at the very end closes the last line; it does not start a new
 * empty one.
 */
export function splitLines(text: string): string[] {
	const list = text.split(/\r\n|[\n\r\u2028\u2029]/);
	if (list.length > 1 && list[list.length - 1] === "") list.pop();
	return list;
}

/** True for lines with nothing to see: spaces, tabs, no-break and zero-width characters. */
export function isBlank(line: string): boolean {
	return !VISIBLE.test(line);
}

/* ---------------------------------------------------------------- random */

/** Whole numbers from 0 to n - 1, equally likely, from the crypto generator. */
export function createRandomInt(): (n: number) => number {
	const buffer = new Uint32Array(1024);
	let next = buffer.length;
	return (n) => {
		const limit = Math.floor(0x100000000 / n) * n;
		for (;;) {
			if (next === buffer.length) {
				crypto.getRandomValues(buffer);
				next = 0;
			}
			const value = buffer[next++];
			if (value < limit) return value % n;
		}
	};
}

/** Fisher-Yates shuffle of a copy. */
export function shuffle<T>(items: readonly T[], randomInt = createRandomInt()): T[] {
	const list = [...items];
	for (let i = list.length - 1; i > 0; i--) {
		const j = randomInt(i + 1);
		[list[i], list[j]] = [list[j], list[i]];
	}
	return list;
}

export function shuffleLines(
	text: string,
	{ dropBlank = true, numbered = false }: { dropBlank?: boolean; numbered?: boolean } = {},
	randomInt = createRandomInt(),
): string[] {
	const list = splitLines(text).filter((line) => !dropBlank || !isBlank(line));
	const mixed = shuffle(list, randomInt);
	return numbered ? mixed.map((line, index) => `${index + 1}. ${line}`) : mixed;
}

/* ------------------------------------------------------------ duplicates */

export type DedupeShow = "unique" | "single" | "repeated";

export interface DedupeOptions {
	/** "Apple" and "apple" count as different lines. */
	caseSensitive: boolean;
	/** Cut spaces at both ends before comparing, and in the output. */
	trim: boolean;
	/** Drop blank lines. When false they stay where they are and never count as duplicates. */
	removeBlank: boolean;
	/** One copy of every line, only lines that occur once, or one copy of each repeated line. */
	show: DedupeShow;
}

export interface DedupeResult {
	lines: string[];
	total: number;
	blank: number;
	/** Different non-blank lines in the input. */
	distinct: number;
	/** Non-blank lines beyond the first copy. */
	extraCopies: number;
}

export function dedupeLines(text: string, options: DedupeOptions): DedupeResult {
	const input = text === "" ? [] : splitLines(text);
	const counts = new Map<string, number>();
	const rows = input.map((raw) => {
		const line = options.trim ? raw.trim() : raw;
		if (isBlank(raw)) return { line, key: null };
		const composed = line.normalize("NFC");
		const key = options.caseSensitive ? composed : composed.toLowerCase();
		counts.set(key, (counts.get(key) ?? 0) + 1);
		return { line, key };
	});

	const blank = rows.filter((row) => row.key === null).length;
	const seen = new Set<string>();
	const lines: string[] = [];
	for (const { line, key } of rows) {
		if (key === null) {
			if (!options.removeBlank && options.show === "unique") lines.push(line);
			continue;
		}
		if (seen.has(key)) continue;
		seen.add(key);
		const copies = counts.get(key) ?? 1;
		if (options.show === "single" && copies > 1) continue;
		if (options.show === "repeated" && copies === 1) continue;
		lines.push(line);
	}
	return {
		lines,
		total: input.length,
		blank,
		distinct: counts.size,
		extraCopies: input.length - blank - counts.size,
	};
}

/* --------------------------------------------------------------- sorting */

export type SortMethod = "alphabetical" | "natural" | "numerical" | "length" | "random";

export interface SortOptions {
	method: SortMethod;
	descending: boolean;
	/** Alphabetical: character-code order, capitals before small letters. */
	caseSensitive: boolean;
	removeBlank: boolean;
	removeDuplicates: boolean;
}

// A minus sign counts only at the start of a number that stands alone, so the
// hyphen in "item-5" or "2024-05" is not read as a sign.
const FIRST_NUMBER = /(?:(?<![\p{L}\p{N}])[-\u2212])?(?:\d[\d,]*(?:\.\d+)?|\.\d+)/u;

/** First number written in a line ("$1,250.50 rent" is 1250.5), or null. */
export function firstNumber(line: string): number | null {
	const match = FIRST_NUMBER.exec(line);
	if (!match) return null;
	const value = Number(match[0].replace(/,/g, "").replace("\u2212", "-"));
	return Number.isFinite(value) ? value : null;
}

interface GraphemeSplitter {
	segment(text: string): Iterable<unknown>;
}
/** Intl.Segmenter is newer than the ES2020 types this project compiles against. */
type SegmenterClass = new (locale: undefined, options: { granularity: "grapheme" }) => GraphemeSplitter;
let splitter: GraphemeSplitter | null | undefined;

/** Characters as a reader counts them: one emoji or one accented letter is 1. */
export function visibleLength(line: string): number {
	if (/^[\x20-\x7e\t]*$/.test(line)) return line.length;
	if (splitter === undefined) {
		const Segmenter = (Intl as unknown as { Segmenter?: SegmenterClass }).Segmenter;
		splitter = Segmenter ? new Segmenter(undefined, { granularity: "grapheme" }) : null;
	}
	if (!splitter) return Array.from(line).length;
	let count = 0;
	for (const _ of splitter.segment(line)) count++;
	return count;
}

function byCode(a: string, b: string): number {
	return a < b ? -1 : a > b ? 1 : 0;
}

export function sortLines(text: string, options: SortOptions, randomInt?: (n: number) => number): string[] {
	let list = text === "" ? [] : splitLines(text);
	const blanks = options.removeBlank ? [] : list.filter(isBlank);
	list = list.filter((line) => !isBlank(line));

	if (options.removeDuplicates) {
		const seen = new Set<string>();
		list = list.filter((line) => {
			const key = options.caseSensitive ? line : line.toLowerCase();
			if (seen.has(key)) return false;
			seen.add(key);
			return true;
		});
	}

	const direction = options.descending ? -1 : 1;
	let sorted: string[];
	if (options.method === "random") {
		sorted = shuffle(list, randomInt);
	} else if (options.method === "length") {
		sorted = list
			.map((line) => ({ line, size: visibleLength(line) }))
			.sort((a, b) => (a.size - b.size) * direction)
			.map(({ line }) => line);
	} else if (options.method === "numerical") {
		const rows = list.map((line) => ({ line, value: firstNumber(line) }));
		// Lines without a number stay together after the numbers, both ways round.
		sorted = [
			...rows
				.filter((row): row is { line: string; value: number } => row.value !== null)
				.sort((a, b) => (a.value - b.value) * direction),
			...rows.filter((row) => row.value === null),
		].map(({ line }) => line);
	} else if (options.method === "alphabetical" && options.caseSensitive) {
		sorted = list.sort((a, b) => byCode(a, b) * direction);
	} else {
		const collator = new Intl.Collator(undefined, {
			numeric: options.method === "natural",
			sensitivity: options.caseSensitive ? "variant" : "accent",
			caseFirst: options.caseSensitive ? "upper" : "false",
		});
		sorted = list.sort((a, b) => collator.compare(a, b) * direction);
	}
	return [...sorted, ...blanks];
}

/* ----------------------------------------------------------- line breaks */

export interface JoinLinesOptions {
	/** Keep one blank line wherever the input had at least one. */
	keepParagraphs: boolean;
	/** What replaces each removed break. */
	joiner: " " | "";
	/** Turn "exam-" + "ple" into "example". */
	mendHyphens: boolean;
}

export interface JoinLinesResult {
	text: string;
	/** Line breaks in the input that are gone from the output. */
	removed: number;
	paragraphs: number;
}

export function joinLines(text: string, options: JoinLinesOptions): JoinLinesResult {
	const normal = text.replace(/\r\n|[\r\u0085\u2028\u2029\v\f]/g, "\n");
	const paragraphs = normal
		.split(/\n[^\S\n]*\n\s*/)
		.map((block) => {
			let joined = block;
			if (options.mendHyphens) {
				joined = joined
					.replace(/(\p{L})[-\u00AD\u2010][^\S\n]*\n\s*(?=\p{Ll})/gu, "$1")
					// Before a capital or a digit the hyphen is real ("COVID-" + "19").
					.replace(/([\p{L}\p{N}]-)[^\S\n]*\n\s*(?=[\p{L}\p{N}])/gu, "$1");
			}
			return joined
				.replace(/[^\S\n]*\n\s*/g, options.joiner)
				.replace(/\s+/g, " ")
				.trim();
		})
		.filter(Boolean);
	const output = paragraphs.join(options.keepParagraphs ? "\n\n" : options.joiner);
	const breaks = (value: string) => value.split("\n").length - 1;
	return {
		text: output,
		removed: breaks(normal) - breaks(output),
		paragraphs: options.keepParagraphs ? paragraphs.length : Math.min(1, paragraphs.length),
	};
}

/* --------------------------------------------------- blank lines, spaces */

export function removeEmptyLines(
	text: string,
	{ keepOne = false }: { keepOne?: boolean } = {},
): { text: string; removed: number; total: number } {
	const input = text === "" ? [] : splitLines(text);
	const kept: string[] = [];
	let gap = false;
	for (const line of input) {
		if (isBlank(line)) {
			gap = kept.length > 0;
			continue;
		}
		if (keepOne && gap) kept.push("");
		gap = false;
		kept.push(line);
	}
	return { text: kept.join("\n"), removed: input.length - kept.length, total: input.length };
}

export interface SpaceOptions {
	/** Leave the spaces and tabs at the start of each line alone. */
	keepIndent?: boolean;
	/** Also close the gap in "word ," and "word !". */
	tightenPunctuation?: boolean;
}

export function squeezeSpaces(text: string, options: SpaceOptions = {}): { text: string; removed: number } {
	const output = text
		.split(/\r\n|[\n\r\u2028\u2029]/)
		.map((raw) => {
			// Zero-width joiners stay: Hindi, Persian and many emoji need them.
			const line = raw.replace(/[\u200B\u2060\uFEFF]/g, "");
			const indent = options.keepIndent ? (/^[ \t]*/.exec(line)?.[0] ?? "") : "";
			let body = line.slice(indent.length).replace(/\s+/g, " ").trim();
			if (options.tightenPunctuation) body = body.replace(/ +(?=[,.;:!?](?:\s|$))/g, "");
			return body ? indent + body : "";
		})
		.join("\n");
	const size = (value: string) => Array.from(value.replace(/\r\n/g, "\n")).length;
	return { text: output, removed: size(text) - size(output) };
}
