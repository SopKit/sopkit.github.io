/** Prompts divided by XML-style tags: write them, and check that every tag is closed. */

export interface PromptPart {
	tag: string;
	text: string;
}

export const TAG_NAME = /^[A-Za-z_][\w.-]*$/;

export function buildXmlPrompt(parts: PromptPart[]): string {
	return parts
		.filter((part) => part.text.trim())
		.map(({ tag, text }) => {
			if (!TAG_NAME.test(tag)) throw new Error(`"${tag}" cannot be a tag name. Use letters, digits, - and _, and start with a letter.`);
			return `<${tag}>\n${text.trim()}\n</${tag}>`;
		})
		.join("\n\n");
}

/** Text the parts must not contain, because it would close them early. */
export const closesEarly = ({ tag, text }: PromptPart) => text.includes(`</${tag}>`);

export interface TagNode {
	name: string;
	line: number;
	/** Characters of text directly or indirectly inside. */
	length: number;
	snippet: string;
	children: TagNode[];
}

/**
 * Reads tags the way a person would, not as strict XML: a stray < or & in the text is fine,
 * and a tag that never closes is reported while the rest is still shown.
 */
export function readXmlPrompt(source: string): { tree: TagNode[]; problems: string[]; outside: number } {
	// Angle brackets inside code are not prompt tags.
	const hidden = source.replace(/```[\s\S]*?```|`[^`\n]*`|<!--[\s\S]*?-->/g, (part) => part.replace(/[^\n]/g, " "));
	const root: TagNode[] = [];
	const open: { node: TagNode; from: number; siblings: TagNode[] }[] = [];
	const problems: string[] = [];
	let outside = 0;
	let end = 0;
	let line = 1;
	for (const match of hidden.matchAll(/<(\/?)([A-Za-z_][\w.-]*)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/g)) {
		const before = hidden.slice(end, match.index);
		if (!open.length) outside += before.trim().length;
		line += before.split("\n").length - 1;
		const [whole, closing, name, , selfClosing] = match;
		end = match.index + whole.length;
		const siblings = open.length ? open[open.length - 1].node.children : root;
		if (closing) {
			const index = open.map((entry) => entry.node.name).lastIndexOf(name);
			if (index < 0) {
				const other = open[open.length - 1]?.node.name;
				problems.push(`Line ${line}: </${name}> closes a tag that was never opened${other && other.toLowerCase() === name.toLowerCase() ? `. The open tag is <${other}>, and capitals count` : ""}.`);
				continue;
			}
			for (const { node } of open.slice(index + 1).reverse()) problems.push(`Line ${node.line}: <${node.name}> is not closed before </${name}> on line ${line}.`);
			const { node, from } = open[index];
			const inner = source.slice(from, match.index).trim();
			node.length = inner.length;
			node.snippet = node.children.length ? "" : inner.replace(/\s+/g, " ").slice(0, 80);
			open.length = index;
		} else {
			const node: TagNode = { name, line, length: 0, snippet: "", children: [] };
			siblings.push(node);
			if (!selfClosing) open.push({ node, from: end, siblings });
		}
		line += whole.split("\n").length - 1;
	}
	if (!open.length) outside += hidden.slice(end).trim().length;
	for (const { node } of open) problems.push(`Line ${node.line}: <${node.name}> is never closed.`);
	return { tree: root, problems, outside };
}
