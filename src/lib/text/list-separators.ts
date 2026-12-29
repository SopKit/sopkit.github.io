/** Column of lines to a separated row, and back. Used by the Comma Separator page. */
import { isBlank, splitLines } from "./line-tools";

export type QuoteStyle = "none" | "single" | "double";
export type WrapStyle = "none" | "round" | "square";

export interface JoinItemsOptions {
	separator: string;
	quote: QuoteStyle;
	wrap: WrapStyle;
	skipBlank: boolean;
	removeDuplicates: boolean;
}

export interface JoinItemsResult {
	text: string;
	items: number;
	/** Unquoted items that contain the separator character and would be read as two. */
	conflicts: number;
}

const WRAPS: Record<WrapStyle, [string, string]> = { none: ["", ""], round: ["(", ")"], square: ["[", "]"] };

export function quoteItem(item: string, quote: QuoteStyle, wrap: WrapStyle): string {
	if (quote === "single") return `'${item.replace(/'/g, "''")}'`;
	// Inside [ ] the row is a JSON or JavaScript array, so escape as JSON does.
	if (quote === "double") return wrap === "square" ? JSON.stringify(item) : `"${item.replace(/"/g, '""')}"`;
	return item;
}

export function joinItems(text: string, options: JoinItemsOptions): JoinItemsResult {
	let items = (text === "" ? [] : splitLines(text)).map((line) => line.trim());
	if (options.skipBlank) items = items.filter((item) => !isBlank(item));
	if (options.removeDuplicates) items = [...new Set(items)];
	const mark = options.separator.trim() || options.separator;
	const [open, close] = WRAPS[options.wrap];
	return {
		text: items.length
			? open + items.map((item) => quoteItem(item, options.quote, options.wrap)).join(options.separator) + close
			: "",
		items: items.length,
		conflicts: options.quote === "none" && mark ? items.filter((item) => item.includes(mark)).length : 0,
	};
}

/**
 * Splits a separated row into items. A separator inside "double" or 'single'
 * quotes does not split, and a doubled quote stands for one quote. An
 * apostrophe inside a word is just a letter.
 */
export function splitItems(text: string, separator: string, skipBlank = true): string[] {
	const items: string[] = [];
	let current = "";
	let quote = "";
	let quoted = false;
	const push = () => {
		const item = quoted ? current : current.trim();
		if (quoted || !skipBlank || item) items.push(item);
		current = "";
		quoted = false;
	};
	const source = text.replace(/\r\n?/g, "\n");
	for (let i = 0; i < source.length; i++) {
		const char = source[i];
		if (quote) {
			if (char === quote && source[i + 1] === quote) {
				current += quote;
				i++;
			} else if (char === quote) quote = "";
			else current += char;
		} else if ((char === '"' || char === "'") && !quoted && current.trim() === "" && closes(source, i, char, separator)) {
			quote = char;
			quoted = true;
			current = "";
		} else if (char === separator || char === "\n") push();
		else if (!(quoted && /\s/.test(char))) current += char;
	}
	push();
	return items;
}

/** A quote opens an item only if a matching one ends it before a separator. */
function closes(source: string, start: number, quote: string, separator: string): boolean {
	for (let i = start + 1; i < source.length; i++) {
		if (source[i] !== quote) continue;
		if (source[i + 1] === quote) {
			i++;
			continue;
		}
		let next = i + 1;
		while (source[next] === " " || (source[next] === "\t" && separator !== "\t")) next++;
		return next >= source.length || source[next] === separator || source[next] === "\n";
	}
	return false;
}
