/** Table of contents and link list from a Markdown document, using marked's lexer. */

interface Node {
	type: string;
	raw?: string;
	text?: string;
	href?: string;
	title?: string | null;
	depth?: number;
	tokens?: Node[];
}

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&nbsp;": "\u00a0" };
const decode = (text: string) => text.replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g, (entity) => ENTITIES[entity]);

/** What a reader sees: no asterisks, backticks, link targets, images or tags. */
export function plainText(nodes: readonly Node[] = []): string {
	return nodes
		.map((node) => {
			if (node.type === "image" || node.type === "html") return "";
			if (node.type === "br") return " ";
			if (node.type !== "codespan" && node.tokens?.length) return plainText(node.tokens);
			return decode(node.text ?? "");
		})
		.join("");
}

/** The heading's own Markdown with links unwrapped, because a link cannot sit inside a link. */
function linkLabel(nodes: readonly Node[] = []): string {
	return nodes
		.map((node) => {
			if (node.type === "image" || node.type === "html") return "";
			if (node.type === "link") return linkLabel(node.tokens);
			if (node.type === "text") return (node.raw ?? "").replace(/[[\]]/g, "\\$&");
			return node.raw ?? "";
		})
		.join("");
}

/** Removes a YAML block at the top, but not an ordinary horizontal rule. */
export function stripFrontMatter(markdown: string): string {
	const match = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/.exec(markdown);
	if (!match) return markdown;
	const yaml = match[1].split(/\r?\n/).every((line) => /^(?:\s*$|\s*#|\s+\S|- |[\w"'.-]+\s*:)/.test(line));
	return yaml ? markdown.slice(match[0].length) : markdown;
}

/**
 * GitHub's rule: small letters, spaces to hyphens, everything but letters,
 * marks, digits, "_" and "-" removed. Checked against the anchors recorded from
 * github.com in the github-slugger project (test/fixtures.json).
 */
export function githubAnchor(heading: string): string {
	return heading
		.trim()
		.toLowerCase()
		.replace(/[^\p{Alphabetic}\p{M}\p{Nd}\p{Nl}\p{Pc} -]/gu, "")
		.replace(/ /g, "-");
}

/** Repeats get -1, -2 and so on, skipping any anchor another heading already has. */
export function createAnchors(): (heading: string) => string {
	const used = new Map<string, number>();
	return (heading) => {
		const base = githubAnchor(heading);
		let anchor = base;
		while (used.has(anchor)) {
			const next = (used.get(base) ?? 0) + 1;
			used.set(base, next);
			anchor = `${base}-${next}`;
		}
		used.set(anchor, 0);
		return anchor;
	};
}

export interface TocOptions {
	/** Largest heading to list, 1 for "#". */
	from: number;
	/** Smallest heading to list, 6 for "######". */
	to: number;
}

type Lexer = { lexer: (source: string) => unknown };

function eachNode(nodes: readonly Node[], visit: (node: Node) => void): void {
	for (const node of nodes) {
		visit(node);
		const table = node as Node & { header?: { tokens: Node[] }[]; rows?: { tokens: Node[] }[][]; items?: Node[] };
		if (node.type === "table") {
			for (const cell of [...(table.header ?? []), ...(table.rows ?? []).flat()]) eachNode(cell.tokens, visit);
		} else if (node.type === "list") eachNode(table.items ?? [], visit);
		else if (node.tokens) eachNode(node.tokens, visit);
	}
}

export function buildToc(marked: Lexer, markdown: string, { from, to }: TocOptions): string {
	const anchorFor = createAnchors();
	const headings: { depth: number; label: string; anchor: string }[] = [];
	eachNode(marked.lexer(stripFrontMatter(markdown)) as Node[], (node) => {
		if (node.type !== "heading") return;
		// Skipped headings count too: they still take an anchor on the page.
		const anchor = anchorFor(plainText(node.tokens));
		const depth = node.depth ?? 1;
		if (depth < from || depth > to) return;
		headings.push({ depth, label: linkLabel(node.tokens).trim(), anchor });
	});
	// Indent by parent, not by level, so a jump from ## to ##### still nests one step.
	const parents: number[] = [];
	return headings
		.map(({ depth, label, anchor }) => {
			while (parents.length && parents[parents.length - 1] >= depth) parents.pop();
			const indent = "  ".repeat(parents.length);
			parents.push(depth);
			return `${indent}- [${label}](#${anchor})`;
		})
		.join("\n");
}

export type LinkKind = "link" | "image" | "html link" | "html image" | "unused reference";

export interface MarkdownLink {
	kind: LinkKind;
	text: string;
	url: string;
	title: string;
}

const HTML_LINK = /<(a|img)\b[^>]*?\s(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>/gi;

export function listLinks(marked: Lexer, markdown: string): MarkdownLink[] {
	const tree = marked.lexer(stripFrontMatter(markdown)) as Node[] & { links?: Record<string, { href: string; title?: string | null }> };
	const found: MarkdownLink[] = [];
	eachNode(tree, (node) => {
		if (node.type === "link" || node.type === "image") {
			found.push({
				kind: node.type,
				text: (node.type === "link" ? plainText(node.tokens) : decode(node.text ?? "")).replace(/\s+/g, " ").trim(),
				url: node.href ?? "",
				title: node.title ?? "",
			});
		} else if (node.type === "html") {
			for (const match of (node.raw ?? "").matchAll(HTML_LINK)) {
				const image = match[1].toLowerCase() === "img";
				const alt = image ? /\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(match[0]) : null;
				found.push({
					kind: image ? "html image" : "html link",
					text: alt?.[1] ?? alt?.[2] ?? "",
					url: decode(match[2] ?? match[3] ?? match[4] ?? ""),
					title: "",
				});
			}
		}
	});
	const used = new Set(found.map((link) => link.url));
	for (const [label, { href, title }] of Object.entries(tree.links ?? {})) {
		if (!used.has(href)) found.push({ kind: "unused reference", text: label, url: href, title: title ?? "" });
	}
	return found;
}

export const LINK_FORMATS = ["Text, tab, URL", "URLs only", "CSV with type, text, URL and title"];
export const LINK_FILTERS = ["Links and images", "Links only", "Images only"];

export function formatLinks(links: MarkdownLink[], filter: string, format: string): string {
	const chosen = links.filter((link) =>
		filter === LINK_FILTERS[1] ? !link.kind.includes("image") : filter === LINK_FILTERS[2] ? link.kind.includes("image") : true,
	);
	if (format === LINK_FORMATS[1]) return [...new Set(chosen.map((link) => link.url))].join("\n");
	if (format === LINK_FORMATS[2]) {
		const cell = (value: string) => (/[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);
		return chosen.length
			? ["type,text,url,title", ...chosen.map((link) => [link.kind, link.text, link.url, link.title].map(cell).join(","))].join("\n")
			: "";
	}
	return chosen.map((link) => `${link.text}\t${link.url}`).join("\n");
}
