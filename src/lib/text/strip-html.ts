/** Plain text from HTML source, without running or loading anything from it. */
import { decodeEntities } from "../dev/html-entities";

export interface StripOptions {
	/** Write each link's address after its text: Docs (https://example.com). */
	keepLinks?: boolean;
	parseHtml?: (reference: string) => string;
}

/** Elements whose content is never text for a reader. */
const SILENT = /<(script|style|template|noscript|svg|head)\b(?:"[^"]*"|'[^']*'|[^'">])*>[\s\S]*?(?:<\/\1\s*>|$)/gi;
const TOKEN = /<!--[\s\S]*?(?:-->|$)|<!\[CDATA\[([\s\S]*?)\]\]>|<[!?][^>]*>|<(\/?)([a-z][a-z0-9-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/gi;
const PARAGRAPH = /^(?:p|h[1-6]|ul|ol|dl|table|blockquote|pre|figure|hr)$/;
const LINE = /^(?:div|li|tr|dt|dd|section|article|header|footer|main|nav|aside|form|fieldset|figcaption|caption|address|option|title|details|summary)$/;

export function stripHtml(html: string, { keepLinks = false, parseHtml }: StripOptions = {}): { text: string; tags: number } {
	let tags = 0;
	let address = "";
	let cursor = 0;
	let isPre = 0;
	let output = "";
	const source = html.replace(SILENT, () => {
		tags += 2;
		return " ";
	});
	const add = (raw: string) => {
		const { output: text } = decodeEntities(raw, { parseHtml });
		// Marks the spaces that came from entities or <pre>, so the clean-up below leaves them alone.
		output += isPre ? text.replace(/ /g, "\ue000").replace(/\r?\n/g, "\ue001") : text.replace(/[ \t\r\n\f]+/g, " ");
	};
	for (const match of source.matchAll(TOKEN)) {
		add(source.slice(cursor, match.index));
		cursor = (match.index ?? 0) + match[0].length;
		if (match[1] !== undefined) output += match[1];
		if (!match[3]) continue;
		tags++;
		const [, , closing, rawName, attributes] = match;
		const name = rawName.toLowerCase();
		if (name === "pre") isPre = closing ? 0 : 1;
		if (name === "br") output += "\n";
		else if (PARAGRAPH.test(name)) output += "\ue003";
		else if (LINE.test(name)) output += "\ue002";
		else if ((name === "td" || name === "th") && !closing) output += "\t";
		if (name === "li" && !closing) output += "- ";
		if (name === "a" && keepLinks) {
			if (!closing) {
				const found = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attributes);
				address = decodeEntities(found?.[1] ?? found?.[2] ?? found?.[3] ?? "", { parseHtml }).output.trim();
			} else if (address) {
				if (!output.trimEnd().endsWith(address)) output += ` (${address})`;
				address = "";
			}
		}
	}
	add(source.slice(cursor));
	// Neighbouring block edges, such as </li><li>, make one break between them.
	const text = output
		.replace(/[ \ue002]*\ue003[ \ue002\ue003]*/g, "\n\n")
		.replace(/ *\ue002[ \ue002]*/g, "\n")
		.replace(/ *\n[ \t]*/g, "\n")
		.replace(/\n\t/g, "\n")
		.replace(/ *\t */g, "\t")
		.replace(/ {2,}/g, " ")
		.replace(/\n{3,}/g, "\n\n")
		.replace(/\ue000/g, " ")
		.replace(/\ue001/g, "\n");
	return { text: text.trim(), tags };
}
