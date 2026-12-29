/**
 * Markdown to HTML, to a printable page and to plain text.
 *
 * Parsing follows CommonMark with the GitHub additions (tables, task lists,
 * strikethrough, bare links) through the `marked` parser. Plain text is made
 * from the parsed document, not with search and replace, so underscores in
 * file_names and stars in 2 * 3 * 4 survive.
 */

import { Marked, type Token, type Tokens } from "marked";

export interface HtmlOptions {
	/** Turn a single line break into <br>, as chat apps and GitHub comments do. */
	breaks?: boolean;
	/** Give each heading an id that follows GitHub's rules. */
	headingIds?: boolean;
}

/** GitHub's anchor rule: small letters, no punctuation, spaces to hyphens. */
export function headingId(text: string, used: Map<string, number>): string {
	const base = text.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, "").replace(/ /g, "-");
	const count = used.get(base) ?? 0;
	used.set(base, count + 1);
	return count === 0 ? base : `${base}-${count}`;
}

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };
const escapeHtml = (text: string) => text.replace(/[&<>"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[character] ?? character);

export function markdownToHtml(source: string, { breaks = false, headingIds = false }: HtmlOptions = {}): string {
	const parser = new Marked({ gfm: true, breaks, async: false });
	if (headingIds) {
		const used = new Map<string, number>();
		parser.use({
			renderer: {
				heading({ tokens, depth }: Tokens.Heading) {
					const id = headingId(plainInline(tokens, { links: "text" }), used);
					return `<h${depth} id="${escapeHtml(id)}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
				},
			},
		});
	}
	return (parser.parse(source.replace(/^\uFEFF/, "")) as string).trimEnd();
}

/* ------------------------------------------------------------------ pages */

const PAGE_CSS = `body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans",sans-serif;line-height:1.6;color:#1f2328;background:#fff;overflow-wrap:anywhere}
h1,h2,h3,h4,h5,h6{line-height:1.25;margin:1.4em 0 .5em;break-after:avoid}
h1{font-size:2em}h2{font-size:1.5em}h3{font-size:1.25em}h1,h2{border-bottom:1px solid #d1d9e0;padding-bottom:.25em}
body>:first-child{margin-top:0}p,ul,ol,blockquote,pre,table{margin:0 0 1em}
ul,ol{padding-left:1.75em}li>input{margin:0 .4em 0 0}
blockquote{border-left:.25em solid #d1d9e0;padding-left:1em;color:#59636e}
code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.88em;background:#f0f2f4;border-radius:.3em;padding:.15em .35em}
pre{background:#f0f2f4;border-radius:.4em;padding:1em;white-space:pre-wrap;break-inside:avoid}pre code{background:none;padding:0}
table{border-collapse:collapse;max-width:100%}th,td{border:1px solid #d1d9e0;padding:.4em .75em;text-align:left;vertical-align:top}th{background:#f6f8fa}
tr,img{break-inside:avoid}thead{display:table-header-group}
img{max-width:100%}hr{border:0;border-top:1px solid #d1d9e0;margin:1.5em 0}a{color:#0969da}`;

export interface PageOptions {
	title: string;
	/** Extra rules such as @page size. */
	css?: string;
	/** Body text size in points. */
	fontSize?: number;
	/** Block everything a preview does not need. Pictures from the web load only when allowed. */
	policy?: "preview" | "preview-with-images";
	lang?: string;
}

/** A complete HTML document around rendered Markdown. */
export function htmlPage(body: string, { title, css = "", fontSize, policy, lang = "en" }: PageOptions): string {
	const guard = policy
		? `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data: blob:${policy === "preview-with-images" ? " https: http:" : ""}">\n`
		: "";
	const size = fontSize ? `body{font-size:${fontSize}pt}` : "";
	return `<!DOCTYPE html>
<html lang="${escapeHtml(lang)}">
<head>
<meta charset="utf-8">
${guard}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
${PAGE_CSS}
${size}${css}
</style>
</head>
<body>
${body}
</body>
</html>
`;
}

/** The first heading, or the first line of text, for a file name and page title. */
export function documentTitle(source: string): string {
	const tokens = new Marked({ gfm: true }).lexer(source);
	const heading = tokens.find((token) => token.type === "heading") as Tokens.Heading | undefined;
	const text = heading ? plainInline(heading.tokens, { links: "text" }) : markdownToPlain(source).split("\n")[0] ?? "";
	return text.trim().slice(0, 80) || "Document";
}

export const fileStem = (title: string) =>
	title.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "document";

/* ------------------------------------------------------------- plain text */

export interface PlainOptions {
	/** What stays of a link: its words, or its words and the address in brackets. */
	links?: "text" | "address";
	/** The mark in front of list items. An empty string drops it. */
	bullet?: string;
}

const decode = (text: string) =>
	text
		.replace(/&(?:amp|lt|gt|quot|#39);/g, (entity) => ENTITIES[entity] ?? entity)
		.replace(/&nbsp;/g, "\u00a0")
		.replace(/&#(\d{1,7});/g, (entity, code: string) => (Number(code) <= 0x10ffff ? String.fromCodePoint(Number(code)) : entity))
		.replace(/&#x([\da-f]{1,6});/gi, (entity, code: string) => (parseInt(code, 16) <= 0x10ffff ? String.fromCodePoint(parseInt(code, 16)) : entity));

function plainInline(tokens: Token[] | undefined, options: PlainOptions): string {
	let output = "";
	for (const token of tokens ?? []) {
		switch (token.type) {
			case "br":
				output += "\n";
				break;
			case "codespan":
				output += token.text;
				break;
			case "image":
				output += token.text;
				break;
			case "link": {
				const words = plainInline(token.tokens, options);
				const address = String(token.href).replace(/^mailto:/, "");
				output += options.links === "address" && address && address !== words && !address.startsWith("#") ? `${words} (${address})` : words;
				break;
			}
			case "html":
				if (/^<br\b/i.test(token.raw)) output += "\n";
				break;
			case "checkbox":
				break;
			default:
				output += "tokens" in token && token.tokens ? plainInline(token.tokens, options) : decode(String((token as Tokens.Text).text ?? ""));
		}
	}
	return output;
}

function plainBlocks(tokens: Token[], options: PlainOptions): string[] {
	const blocks: string[] = [];
	for (const token of tokens) {
		switch (token.type) {
			case "space":
			case "def":
				break;
			case "hr":
				break;
			case "code":
				blocks.push((token as Tokens.Code).text);
				break;
			case "html": {
				const text = decode(token.raw.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/?[a-z][^>]*>/gi, "")).trim();
				if (text) blocks.push(text);
				break;
			}
			case "blockquote":
				blocks.push(...plainBlocks(token.tokens ?? [], options));
				break;
			case "table": {
				const table = token as Tokens.Table;
				blocks.push([table.header, ...table.rows].map((row) => row.map((cell) => plainInline(cell.tokens, options)).join("\t")).join("\n"));
				break;
			}
			case "list": {
				const list = token as Tokens.List;
				const first = Number(list.start) || (list.start === 0 ? 0 : 1);
				blocks.push(
					list.items
						.map((item, index) => {
							const box = item.task ? (item.checked ? "[x] " : "[ ] ") : "";
							const mark = list.ordered ? `${first + index}. ` : options.bullet ? `${options.bullet} ` : "";
							const inner = plainBlocks(item.tokens, options).join(list.loose ? "\n\n" : "\n");
							const [head, ...rest] = `${box}${inner}`.split("\n");
							const indent = " ".repeat(mark.length);
							return [mark + head, ...rest.map((line) => (line ? indent + line : line))].join("\n");
						})
						.join(list.loose ? "\n\n" : "\n"),
				);
				break;
			}
			default: {
				const text = "tokens" in token && token.tokens ? plainInline(token.tokens, options) : decode(String((token as Tokens.Text).text ?? ""));
				if (text.trim()) blocks.push(text);
			}
		}
	}
	return blocks;
}

export function markdownToPlain(source: string, options: PlainOptions = {}): string {
	const settings = { links: "text" as const, bullet: "-", ...options };
	return plainBlocks(new Marked({ gfm: true }).lexer(source.replace(/^\uFEFF/, "")), settings).join("\n\n").trim();
}
