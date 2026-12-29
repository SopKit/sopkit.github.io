/** Pulls numbers out of running text, with thousands separators, signs and decimals kept together. */

export interface NumberOptions {
	/** 1.234,56 instead of 1,234.56. */
	decimalComma?: boolean;
	unique?: boolean;
	/** Reads 2026-12-30 as one item to skip, together with times and version numbers. */
	skipDates?: boolean;
}

export interface FoundNumber {
	/** As written in the text. */
	raw: string;
	/** Plain digits with a point, ready for a spreadsheet or a script. */
	plain: string;
}

const GROUPED = String.raw`\d{1,3}(?:(?:,\d{2,3})*,\d{3})(?:\.\d+)?|\d+(?:\.\d+)?|\.\d+`;
const GROUPED_COMMA = String.raw`\d{1,3}(?:(?:\.\d{2,3})*\.\d{3})(?:,\d+)?|\d+(?:,\d+)?`;
const DATES = /\b\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2})?)?\b|\b\d{1,2}([/.-])\d{1,2}\1(?:\d{4}|\d{2})\b|\b\d{1,2}:\d{2}(?::\d{2})?\b|\bv?\d+(?:\.\d+){2,}\b/gi;

export function findNumbers(text: string, { decimalComma = false, unique = false, skipDates = true }: NumberOptions = {}): FoundNumber[] {
	const source = skipDates ? text.replace(DATES, (match) => " ".repeat(match.length)) : text;
	// A minus counts as a sign only where a word or another number does not run into it.
	const pattern = new RegExp(`(?<![\\p{L}\\p{N}_.,])(?:(?<![\\p{L}\\p{N}])[-−+])?(?:${decimalComma ? GROUPED_COMMA : GROUPED})(?:e[-+]?\\d+)?(?![\\p{L}_])|(?<=[\\p{L}_-])\\d+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?(?=[\\p{L}_])`, "giu");
	const seen = new Set<string>();
	const found: FoundNumber[] = [];
	for (const [raw] of source.matchAll(pattern)) {
		const bare = decimalComma ? raw.replace(/\./g, "").replace(",", ".") : raw.replace(/,/g, "");
		const plain = bare.replace("−", "-").replace(/^\+/, "").replace(/^(-?)\./, "$10.");
		if (unique && seen.has(plain)) continue;
		seen.add(plain);
		found.push({ raw, plain });
	}
	return found;
}
