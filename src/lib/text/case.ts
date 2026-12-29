/**
 * Letter-case conversion: prose styles (Title Case, Sentence case ...) and
 * programming name styles (camelCase, kebab-case ...). Pure functions.
 */

import { splitSentences } from "./sentences";

export type NameStyle = "camel" | "pascal" | "snake" | "kebab" | "constant" | "dot" | "path";
export type ProseStyle = "upper" | "lower" | "title" | "sentence" | "alternating" | "inverse";

export interface NameOptions {
	/** Keep HTML in parseHTMLString in capitals (camelCase and PascalCase only). */
	keepAcronyms?: boolean;
	/** Break before and after numbers: version2 becomes version-2. */
	splitDigits?: boolean;
	/** é becomes e, ß becomes ss. Only touches Latin letters. */
	stripAccents?: boolean;
}

const LATIN_EXTRAS: Record<string, string> = {
	ß: "ss", ẞ: "SS", æ: "ae", Æ: "AE", œ: "oe", Œ: "OE", ø: "o", Ø: "O", đ: "d", Đ: "D", ð: "d", Ð: "D", þ: "th", Þ: "TH", ł: "l", Ł: "L", ı: "i",
};

export function removeAccents(text: string): string {
	return text
		.normalize("NFD")
		.replace(/(\p{Script=Latin})\p{M}+/gu, "$1")
		.normalize("NFC")
		.replace(/[ßẞæÆœŒøØđĐðÐþÞłŁı]/g, (letter) => LATIN_EXTRAS[letter]);
}

const upper = (text: string) => text.toUpperCase();
const lower = (text: string) => text.toLowerCase();

function capitalise(word: string): string {
	const [first = "", ...rest] = Array.from(word);
	return upper(first) + rest.join("");
}

/** Product and protocol names that the capital-letter rules would cut in the wrong place. */
const WHOLE_NAMES = /(?<!\p{L})(?:iOS|iPadOS|macOS|iPhone|iPad|iPod|iMac|iCloud|IPv[46]|OAuth|eBay)(?!\p{Ll})/gu;

/**
 * Words of a name or phrase. Breaks at spaces and punctuation, before a capital
 * that follows a small letter (userId), before the last capital of a run
 * (HTMLParser: HTML, Parser) and after a number inside a word (utf8Encoder).
 * Vowel signs stay with their letters, so Hindi and other scripts survive.
 */
export function splitWords(text: string, splitDigits = false): string[] {
	const spaced = text
		.normalize("NFC")
		.replace(/(?<=[\p{L}\p{M}\p{N}])['’](?=\p{L})/gu, "")
		.replace(WHOLE_NAMES, lower)
		.replace(/(\p{Ll}\p{M}*)(?=\p{Lu})/gu, "$1 ")
		// A plural acronym stays whole: userIDs is user + IDs.
		.replace(/(\p{Lu})(?=\p{Lu}\p{Ll})(?!\p{Lu}s(?!\p{Ll}))/gu, "$1 ")
		// 3DModel keeps "3D" together: the digits must follow a letter.
		.replace(/(\p{L}\p{N}+)(?=\p{Lu})/gu, "$1 ")
		.replace(/(\p{Lu}s)(?=\p{Lu})/gu, "$1 ");
	const parted = splitDigits ? spaced.replace(/(\p{L}\p{M}*)(?=\p{N})|(\p{N})(?=\p{L})/gu, "$& ") : spaced;
	return parted.match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}\u200c\u200d]*/gu) ?? [];
}

const isAcronym = (word: string) => /^(?=(?:.*\p{Lu}){2})[\p{Lu}\p{N}]+s?$/u.test(word);

/** Converts one name. Use `convertNames` for a list with one name per line. */
export function convertName(text: string, style: NameStyle, options: NameOptions = {}): string {
	const source = options.stripAccents ? removeAccents(text) : text;
	const words = splitWords(source, options.splitDigits);
	// In CONSTANT_CASE every word looks like an acronym, so none is kept.
	const keep = Boolean(options.keepAcronyms) && /\p{Ll}/u.test(source.replace(/\p{Lu}s(?!\p{L})/gu, ""));
	const cap = (word: string) => (keep && isAcronym(word) ? word : capitalise(lower(word)));
	switch (style) {
		case "camel":
			return words.map((word, index) => (index === 0 ? lower(word) : cap(word))).join("");
		case "pascal":
			return words.map(cap).join("");
		case "snake":
			return words.map(lower).join("_");
		case "kebab":
			return words.map(lower).join("-");
		case "constant":
			return words.map(upper).join("_");
		case "dot":
			return words.map(lower).join(".");
		case "path":
			return words.map(lower).join("/");
	}
}

/** One name per line; empty lines stay where they are. */
export function convertNames(text: string, style: NameStyle, options: NameOptions = {}): string {
	return text
		.split(/\r?\n/)
		.map((line) => convertName(line, style, options))
		.join("\n");
}

const JS_RESERVED = new Set(
	"await break case catch class const continue debugger default delete do else enum export extends false finally for function if import in instanceof new null return super switch this throw true try typeof var void while with yield let static implements interface package private protected public".split(" "),
);

/** Why a converted name cannot be a JavaScript variable, or null when it can. */
export function variableNameProblem(name: string): string | null {
	if (name === "") return null;
	if (/^\p{N}/u.test(name)) return "starts with a digit";
	if (JS_RESERVED.has(name)) return "is a reserved word in JavaScript";
	return null;
}

/* ------------------------------------------------------------------ prose */

const ALWAYS_CAPITAL = new Set([
	"i", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
	"january", "february", "april", "june", "july", "august", "september", "october", "november", "december",
]);
const TITLES = new Set(["mr", "mrs", "ms", "dr", "prof", "smt", "shri"]);
const DOTTED_LOWER = new Set(["a.m.", "p.m.", "e.g.", "i.e."]);
/** Four letters and up in this shape are a caps-lock slip (hELLO), apart from these. */
const SMALL_THEN_CAPS = new Set(["mRNA", "tRNA", "rRNA"]);
const WORD = /(?:\p{L}\.){2,}|[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’][\p{L}\p{M}]+)*/gu;

export interface SentenceOptions {
	/** Leave NASA and iPhone alone when the rest of the text shows they are deliberate. */
	keepCapitals?: boolean;
	/** Words or phrases to write exactly like this, whatever the input looks like. */
	keepWords?: string[];
}

/** True when more than half of the longer words are in capitals. */
export function isMostlyCapitals(text: string): boolean {
	const words = text.match(/\p{L}{2,}/gu) ?? [];
	const shouted = words.filter((word) => word === upper(word) && word !== lower(word)).length;
	return shouted * 2 > words.length;
}

function isDeliberate(word: string, shouting: boolean): boolean {
	const letters = word.replace(/[^\p{L}]/gu, "");
	if (letters.length < 2) return false;
	if (letters === upper(letters)) return !shouting && letters !== lower(letters);
	if (!/\p{Lu}/u.test(letters.slice(1))) return false;
	return !(/^\p{Ll}\p{Lu}{3,}$/u.test(letters) && !SMALL_THEN_CAPS.has(letters));
}

function escapeRegExp(text: string): string {
	return text.replace(/[\\^$.*+?()[\]{}|/]/g, "\\$&");
}

function restoreWords(text: string, keepWords: string[]): string {
	return keepWords.reduce((result, entry) => {
		const phrase = entry.trim();
		if (!phrase) return result;
		const pattern = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(phrase).replace(/\s+/g, "\\s+")}(?![\\p{L}\\p{N}])`, "giu");
		return result.replace(pattern, () => phrase);
	}, text);
}

export function toSentenceCase(text: string, { keepCapitals = true, keepWords = [] }: SentenceOptions = {}): string {
	const shouting = isMostlyCapitals(text);
	let output = "";
	let from = 0;
	for (const { start, end } of splitSentences(text)) {
		let isFirst = true;
		let afterTitle = false;
		output += text.slice(from, start);
		output += text.slice(start, end).replace(WORD, (word, offset: number, sentence: string) => {
			const leading = isFirst;
			isFirst = false;
			const small = lower(word);
			if (word.includes(".")) {
				if (DOTTED_LOWER.has(small)) return leading ? capitalise(small) : small;
				return word === upper(word) ? word : small;
			}
			if (keepCapitals && isDeliberate(word, shouting)) return word;
			const isName = afterTitle;
			afterTitle = TITLES.has(small) && sentence[offset + word.length] === ".";
			return leading || isName || afterTitle || ALWAYS_CAPITAL.has(small.split(/['’]/)[0]) ? capitalise(small) : small;
		});
		from = end;
	}
	return restoreWords(output + text.slice(from), keepWords);
}

/** Capital first letter for every word; NASA and iPhone stay when the text is not all capitals. */
export function toTitleCase(text: string): string {
	const shouting = isMostlyCapitals(text);
	return text.replace(WORD, (word) => {
		if (word.includes(".")) return DOTTED_LOWER.has(lower(word)) ? lower(word) : word === upper(word) ? word : capitalise(lower(word));
		return isDeliberate(word, shouting) ? word : capitalise(lower(word));
	});
}

export function convertProse(text: string, style: ProseStyle): string {
	switch (style) {
		case "upper":
			return upper(text);
		case "lower":
			return lower(text);
		case "title":
			return toTitleCase(text);
		case "sentence":
			return toSentenceCase(text);
		case "alternating":
			return Array.from(text, (letter, index) => (index % 2 === 0 ? lower(letter) : upper(letter))).join("");
		case "inverse":
			return Array.from(text, (letter) => (letter === upper(letter) ? lower(letter) : upper(letter))).join("");
	}
}
