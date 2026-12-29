/** Hashtags and @mentions in pasted posts. */

// The last group is punctuation that X's open twitter-text library also allows
// inside a tag: middle dot, Hebrew and Tibetan marks, Japanese dashes.
const LETTER = "\\p{L}\\p{M}\\p{N}_\\u200c\\u200d\\u00b7\\u05be\\u05f3\\u05f4\\u0f0b\\u0f0c\\u3003\\u301c\\u30fb\\uff5e";
const URL = /\b(?:https?:\/\/|www\.)\S+|\b[\w-]+(?:\.[\w-]+)+\/\S*/gi;
// "#one#two" is two tags; "C#", "word#tag" and the HTML entity "&#39;" are none.
// An emoji may touch the tag, and its variation selector (U+FE0F) is a mark, so
// that one mark must not block the match.
const TAG_RUN = new RegExp(`(?<![\\p{L}\\p{N}_&]|(?![\\uFE00-\\uFE0F\\u20E3])\\p{M})(?:[#＃][${LETTER}]+)+`, "gu");

export interface CountedItem {
	text: string;
	count: number;
}

function collect(items: Iterable<string>, mergeCase: boolean): CountedItem[] {
	const found = new Map<string, CountedItem>();
	for (const text of items) {
		const key = mergeCase ? text.normalize("NFC").toLowerCase() : text.normalize("NFC");
		const item = found.get(key);
		if (item) item.count++;
		else found.set(key, { text, count: 1 });
	}
	return [...found.values()];
}

export function extractHashtags(
	text: string,
	{ mergeCase = true, skipNumbers = true }: { mergeCase?: boolean; skipNumbers?: boolean } = {},
): CountedItem[] {
	const tags = (text.replace(URL, " ").match(TAG_RUN) ?? [])
		.flatMap((run) => run.split(/[#＃]/))
		.map((tag) => tag.replace(/\u00b7+$/, ""))
		.filter((tag) => (skipNumbers ? /\p{L}/u : /[\p{L}\p{N}]/u).test(tag))
		.map((tag) => `#${tag}`);
	return collect(tags, mergeCase);
}

const NAME = "[\\p{L}\\p{M}\\p{N}_]+";
/** Not inside an email address, but directly after "RT" is fine. */
const BEFORE = "(?:(?<![A-Za-z0-9_%+@-])|(?<=\\bRT))";
const AFTER = "(?![\\p{L}\\p{M}\\p{N}_]|:\\/\\/)";
const SERVER = "(?:@[a-z0-9-]+(?:\\.[a-z0-9-]+)+)?";
const PLAIN_HANDLE = new RegExp(`${BEFORE}@${NAME}${AFTER}`, "giu");
const DOTTED_HANDLE = new RegExp(`${BEFORE}@${NAME}(?:[.-]${NAME})*${SERVER}${AFTER}`, "giu");

export function extractMentions(
	text: string,
	{ mergeCase = true, allowDots = true }: { mergeCase?: boolean; allowDots?: boolean } = {},
): CountedItem[] {
	const handles = text.match(allowDots ? DOTTED_HANDLE : PLAIN_HANDLE) ?? [];
	return collect(handles.filter((handle) => /[\p{L}\p{N}]/u.test(handle)), mergeCase);
}

export const LIST_FORMATS = ["One per line", "Separated by spaces", "Separated by commas", "With counts, most used first"];

export function formatItems(items: CountedItem[], format: string): string {
	const names = items.map((item) => item.text);
	if (format === LIST_FORMATS[1]) return names.join(" ");
	if (format === LIST_FORMATS[2]) return names.join(", ");
	if (format === LIST_FORMATS[3]) {
		return [...items]
			.sort((a, b) => b.count - a.count)
			.map((item) => `${item.text}\t${item.count}`)
			.join("\n");
	}
	return names.join("\n");
}
