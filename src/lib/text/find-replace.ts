/** Literal and regular-expression find and replace with a match count. */

export interface ReplaceOptions {
	search: string;
	replacement: string;
	caseSensitive: boolean;
	/** Skip matches that touch a letter, digit or underscore on either side. */
	wholeWord: boolean;
	/** Read `search` as a JavaScript regular expression and expand $1, \n and \t in the replacement. */
	regex: boolean;
}

const WORD = "[\\p{L}\\p{M}\\p{N}_]";

function buildPattern({ search, caseSensitive, wholeWord, regex }: ReplaceOptions): RegExp {
	let source = regex ? search : search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	if (wholeWord) source = `(?<!${WORD})(?:${source})(?!${WORD})`;
	const flags = `g${caseSensitive ? "" : "i"}${regex ? "m" : ""}`;
	try {
		return new RegExp(source, `${flags}u`);
	} catch (error) {
		// Patterns such as "\-" are valid only without the u flag.
		if (regex && !wholeWord) {
			try {
				return new RegExp(source, flags);
			} catch {
				// Fall through to the message below.
			}
		}
		const reason = error instanceof Error ? error.message.replace(/^.*?:\s*(?=[^:]*$)/, "") : "";
		throw new Error(`That is not a valid regular expression${reason ? ` (${reason.toLowerCase()})` : ""}. Turn off "Regular expression" to search for the characters as typed.`);
	}
}

const ESCAPES: Record<string, string> = { n: "\n", r: "\r", t: "\t", "\\": "\\" };

export function replaceText(text: string, options: ReplaceOptions): { text: string; count: number } {
	if (!options.search) throw new Error("Type something in the Find box first.");
	const pattern = buildPattern(options);
	let count = 0;
	for (const _ of text.matchAll(pattern)) count++;
	if (!count) return { text, count };
	const replacement = options.regex
		? options.replacement.replace(/\\([nrt\\])/g, (_, char: string) => ESCAPES[char])
		: options.replacement;
	return {
		// A plain replacement goes in exactly as typed, so "$1" or "$&" stay as they are.
		text: options.regex ? text.replace(pattern, replacement) : text.replace(pattern, () => replacement),
		count,
	};
}
