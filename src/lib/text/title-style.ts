/**
 * Title case by the style guides, on top of the plain "every word" version in case.ts.
 *
 * APA: https://apastyle.apa.org/style-grammar-guidelines/capitalization/title-case
 * Chicago, 18th edition: prepositions of more than four letters now take a capital.
 */
import { toTitleCase } from "./case";

export type TitleStyle = "every" | "ap" | "apa" | "chicago" | "mla";

const list = (words: string) => new Set(words.split(" "));
const ARTICLES = "a an the";
/** Articles, conjunctions and prepositions of up to three letters. */
const UP_TO_THREE = list(`${ARTICLES} and as but for if nor or so yet at by in of off on per to up via`);
const JOINING = `${ARTICLES} and but for nor or as to`;
const SHORT_PREPOSITIONS = "at by in of off on per up via down from into like near onto over past than upon with";
const LONG_PREPOSITIONS =
	"about above across after against along among around before behind below beneath beside between beyond concerning despite during except inside outside regarding since through throughout toward towards under underneath until within without";

const SMALL_WORDS: Record<Exclude<TitleStyle, "every">, Set<string>> = {
	ap: UP_TO_THREE,
	apa: UP_TO_THREE,
	chicago: list(`${JOINING} ${SHORT_PREPOSITIONS}`),
	mla: list(`${JOINING} ${SHORT_PREPOSITIONS} ${LONG_PREPOSITIONS}`),
};

const WORD = /[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’][\p{L}\p{M}]+)*/gu;

/** One title. Small words keep their capital at the start, after a colon, and (except in APA) at the end. */
function titleLine(line: string, style: Exclude<TitleStyle, "every">): string {
	const small = SMALL_WORDS[style];
	const words = [...line.matchAll(WORD)];
	const last = words.length - 1;
	return words.reduce((result, match, index) => {
		const word = match[0];
		if (!small.has(word.toLowerCase())) return result;
		const before = line.slice(index ? (words[index - 1].index ?? 0) + words[index - 1][0].length : 0, match.index);
		const starts = index === 0 || /[:?!—–.]/.test(before);
		if (starts || (index === last && style !== "apa")) return result;
		return result.slice(0, match.index) + word.toLowerCase() + result.slice((match.index ?? 0) + word.length);
	}, line);
}

export function toTitle(text: string, style: TitleStyle): string {
	const capitalised = toTitleCase(text);
	if (style === "every") return capitalised;
	return capitalised
		.split("\n")
		.map((line) => titleLine(line, style))
		.join("\n");
}
