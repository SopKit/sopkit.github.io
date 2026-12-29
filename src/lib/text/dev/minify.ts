/** Removes what a browser does not need from CSS and HTML, without changing what it shows. */

const CSS_PARTS = /\/\*[\s\S]*?(?:\*\/|$)|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|url\(\s*(?!["'\s])(?:\\[\s\S]|[^)\\])*\)|\s+|[{};]|(?:\\[\s\S]|[^\s"'{};/\\u]|u(?!rl\()|\/(?!\*))+|[\s\S]/gi;

/** One rule start or declaration, already without comments and with single spaces. */
function tightenCss(parts: string[], prelude: boolean): string {
	const kept: string[] = [];
	const hold = (part: string) => `\u0000${kept.push(part) - 1}\u0000`;
	let text = parts.map((part) => (/^["']|^url\(/i.test(part) ? hold(/^url\(/i.test(part) ? part.replace(/^url\(\s*|\s*\)$/gi, (edge) => (edge[0].toLowerCase() === "u" ? "url(" : ")")) : part) : part)).join("").replace(/\s+/g, " ").trim();
	if (!prelude) {
		const at = text.indexOf(":");
		const name = text.slice(0, at).trim();
		const value = text.slice(at + 1).trim();
		// An empty custom property needs its space in older browsers.
		if (at > 0) text = `${name}:${value === "" && name.startsWith("--") ? " " : value}`;
		text = text.replace(/ ?, ?/g, ",").replace(/ ?!\s*important/i, "!important").replace(/\( /g, "(").replace(/ \)/g, ")");
	} else if (text.startsWith("@")) {
		text = text.replace(/ ?, ?/g, ",").replace(/\( /g, "(").replace(/ \)/g, ")").replace(/(\([\w-]+) ?: ?/g, "$1:").replace(/ ?(>=|<=) ?/g, "$1");
	} else {
		text = text.replace(/ ?([~|^$*]?=|[,>~]|\+(?![^(]*\))) ?/g, "$1").replace(/\( /g, "(").replace(/ \)/g, ")").replace(/\[ /g, "[").replace(/ \]/g, "]");
	}
	return text.replace(/\u0000(\d+)\u0000/g, (_, index) => kept[Number(index)]);
}

export function minifyCss(source: string): string {
	const parts = source.match(CSS_PARTS) ?? [];
	let output = "";
	let pending: string[] = [];
	let depth = 0;
	const flush = (prelude: boolean) => {
		const text = tightenCss(pending, prelude);
		pending = [];
		return text;
	};
	for (const part of parts) {
		if (part.startsWith("/*")) {
			if (!part.endsWith("*/")) throw new Error("A comment in this CSS is not closed.");
			if (part.startsWith("/*!")) output += `${part}\n`;
			// A comment can be all that keeps two words apart.
			else if (/[\w-]$/.test(pending[pending.length - 1] ?? "")) pending.push("/**/");
		} else if (part === "{") {
			output += `${flush(true)}{`;
			depth++;
		} else if (part === "}") {
			output = `${output}${flush(false)}`.replace(/;$/, "");
			if (--depth < 0) throw new Error("This CSS has a closing brace without an opening one.");
			output += "}";
		} else if (part === ";") {
			// A semicolon inside brackets belongs to the value, as in a data address.
			const open = pending.join("").replace(/"(?:\\.|[^"])*"|'(?:\\.|[^'])*'/g, "");
			if ((open.match(/\(/g) ?? []).length > (open.match(/\)/g) ?? []).length) pending.push(part);
			else {
				const text = flush(pending.join("").trim().startsWith("@"));
				if (text) output += `${text};`;
			}
		} else pending.push(part);
	}
	if (depth > 0) throw new Error(`This CSS has ${depth === 1 ? "an opening brace that is" : `${depth} opening braces that are`} never closed.`);
	const rest = flush(false);
	return (output + rest).replace(/([\w-])\/\*\*\/(?![\w-])/g, "$1").trim();
}

const BLOCK = /^<\/?(?:address|article|aside|base|blockquote|body|br|caption|center|col|colgroup|dd|details|dialog|div|dl|dt|fieldset|figcaption|figure|footer|form|h[1-6]|head|header|hgroup|hr|html|legend|li|link|main|menu|meta|nav|ol|optgroup|option|p|script|search|section|source|style|summary|table|tbody|td|template|tfoot|th|thead|title|tr|track|ul)\b|^<!doctype|^<!--/i;

export function minifyHtml(source: string, { comments = false }: { comments?: boolean } = {}): string {
	const parts = source.replace(/^\ufeff/, "").match(/<!--[\s\S]*?-->|<(script|style|pre|textarea)\b(?:"[^"]*"|'[^']*'|[^"'>])*>[\s\S]*?<\/\1\s*>|<\/?[a-z](?:"[^"]*"|'[^']*'|[^"'>])*>|<![^>]*>|[^<]+|</gi) ?? [];
	const kept: { text: string; kind: "text" | "block" | "inline" }[] = [];
	for (const part of parts) {
		if (part.startsWith("<!--")) {
			// Conditional comments and marks such as <!--! licence --> can matter.
			if (comments || /^<!--(?:\[if|<!\[|!)/i.test(part)) kept.push({ text: part, kind: "block" });
		} else if (/^<(?:script|style|pre|textarea)\b/i.test(part)) {
			const end = part.search(/>/);
			kept.push({ text: part, kind: /^<(?:textarea|pre)/i.test(part) && end ? (/^<pre/i.test(part) ? "block" : "inline") : "block" });
		} else if (/^<[!/a-z]/i.test(part)) {
			const text = part.replace(/"[^"]*"|'[^']*'|\s*=\s*|\s+/g, (piece) => (/^["']/.test(piece) ? piece : piece.includes("=") ? "=" : " ")).replace(/ >$/, ">").replace(/ \/>$/, "/>");
			kept.push({ text, kind: BLOCK.test(part) ? "block" : "inline" });
		} else {
			const last = kept[kept.length - 1];
			const text = part.replace(/[\t\n\f\r ]+/g, " ");
			// A removed comment can leave two pieces of text side by side.
			if (last?.kind === "text") last.text = `${last.text}${text}`.replace(/ {2,}/g, " ");
			else kept.push({ text, kind: "text" });
		}
	}
	return kept
		.map((part, i) => {
			if (part.kind !== "text") return part.text;
			let { text } = part;
			if (i === 0 || kept[i - 1].kind === "block") text = text.replace(/^ /, "");
			if (i === kept.length - 1 || kept[i + 1].kind === "block") text = text.replace(/ $/, "");
			return text;
		})
		.join("");
}

export function savedReport(before: string, after: string): string {
	const size = (text: string) => new TextEncoder().encode(text).length;
	const [a, b] = [size(before), size(after)];
	return `${a.toLocaleString("en-US")} bytes before, ${b.toLocaleString("en-US")} bytes after${a > 0 && b < a ? `: ${(((a - b) / a) * 100).toFixed(1)}% smaller` : ""}`;
}
