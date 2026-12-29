/** Character references for XML, which knows only five names: amp, lt, gt, quot and apos. */

const XML_NAMES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };

/** XML 1.0 forbids most control characters, even as references. */
// biome-ignore lint/suspicious/noControlCharactersInRegex: these are the characters to remove
const FORBIDDEN = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]|[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g;

export function removeForbidden(text: string): { text: string; removed: number } {
	let removed = 0;
	return { text: text.replace(FORBIDDEN, () => (removed++, "")), removed };
}

/** Text to put between tags or into an attribute. */
export function escapeForXml(text: string, { quotes = true, ascii = false } = {}): string {
	const escaped = text.replace(quotes ? /[&<>"']/g : /[&<>]/g, (sign) => XML_NAMES[sign]);
	return ascii ? escaped.replace(/[^\u0000-\u007f]/gu, (character) => `&#${character.codePointAt(0)};`) : escaped;
}

export interface NamesResult {
	text: string;
	replaced: { name: string; to: string; count: number }[];
	unknown: string[];
	/** Plain & signs that became &amp;. */
	ampersands: number;
}

/**
 * Swaps HTML names such as &nbsp; for numbers, so that an XML parser accepts the text. Tags stay as they are.
 * @param read turns one HTML reference into its characters, or returns it unchanged.
 */
export function namesToNumbers(text: string, read: (reference: string) => string): NamesResult {
	const replaced = new Map<string, { name: string; to: string; count: number }>();
	const unknown = new Set<string>();
	let ampersands = 0;
	const parts = text.split(/(<!\[CDATA\[[\s\S]*?\]\]>|<!--[\s\S]*?-->)/);
	const output = parts.map((part, i) =>
		i % 2
			? part
			: part.replace(/&(?:#\d+;|#x[0-9a-f]+;|([a-z][a-z0-9]*);)?/gi, (reference: string, name: string | undefined) => {
					if (reference === "&") {
						ampersands++;
						return "&amp;";
					}
					if (!name || /^(?:amp|lt|gt|quot|apos)$/.test(name)) return reference.replace(/^&#X/, "&#x");
					const characters = read(reference);
					if (characters === reference) {
						unknown.add(reference);
						ampersands++;
						return `&amp;${name};`;
					}
					const to = Array.from(characters, (character) => XML_NAMES[character] ?? `&#${character.codePointAt(0)};`).join("");
					const known = replaced.get(reference);
					if (known) known.count++;
					else replaced.set(reference, { name: reference, to, count: 1 });
					return to;
				}),
	);
	return { text: output.join(""), replaced: [...replaced.values()], unknown: [...unknown], ampersands };
}
