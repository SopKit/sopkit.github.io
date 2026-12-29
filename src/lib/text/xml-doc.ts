/**
 * Reads XML without a DOM: checks that it is well formed, names the line of the
 * first mistake, prints it with new spacing and turns it into a plain value.
 * Rules: https://www.w3.org/TR/xml/ (well-formedness, not validity against a DTD).
 * External entities are never loaded.
 */

export class XmlError extends Error {
	constructor(
		readonly reason: string,
		readonly offset: number,
		readonly line: number,
		readonly column: number,
	) {
		super(`Line ${line}, column ${column}: ${reason}`);
		this.name = "XmlError";
	}
}

export interface XmlElement {
	kind: "element";
	name: string;
	/** Name, value with entities resolved, and the text as written with its quotes. */
	attributes: { name: string; value: string; raw: string }[];
	children: XmlNode[];
}

export type XmlNode =
	| XmlElement
	| { kind: "text" | "cdata"; raw: string; value: string }
	| { kind: "comment" | "instruction" | "doctype"; raw: string };

export interface XmlDocument {
	/** Everything in order: the declaration, comments, the DOCTYPE and the one root element. */
	nodes: XmlNode[];
	root: XmlElement;
	elements: number;
	depth: number;
}

const NAME = /[\p{L}_:][\p{L}\p{M}\p{N}_:.\-\u00b7]*/uy;
const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const MAX_DEPTH = 2000;

export function parseXml(input: string): XmlDocument {
	const source = input.replace(/^\ufeff/, "");
	const shift = input.length - source.length;
	const fail = (reason: string, at: number): never => {
		const before = source.slice(0, at);
		throw new XmlError(reason, at + shift, before.split("\n").length, at - before.lastIndexOf("\n"));
	};
	const entities = new Map(Object.entries(NAMED));
	const resolve = (raw: string, at: number) =>
		raw.includes("&")
			? raw.replace(/&(?:#x([\da-fA-F]+)|#(\d+)|([^\s;&<]+));|&/g, (all, hex, decimal, name, position: number) => {
					if (all === "&") return fail("A single & has to be written as &amp;.", at + position);
					if (name) return entities.get(name) ?? fail(`&${name}; is not defined. XML itself knows only &amp;, &lt;, &gt;, &quot; and &apos;.`, at + position);
					const code = Number.parseInt(hex ?? decimal, hex ? 16 : 10);
					if (code > 0x10ffff || (code < 32 && code !== 9 && code !== 10 && code !== 13)) return fail(`${all} is not a character that XML allows.`, at + position);
					return String.fromCodePoint(code);
				})
			: raw;
	const nameAt = (at: number, what: string) => {
		NAME.lastIndex = at;
		return NAME.exec(source)?.[0] ?? fail(`${what} is expected here. A name starts with a letter or an underscore.`, at);
	};
	const bad = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/.exec(source);
	if (bad) fail("This control character is not allowed in XML.", bad.index);

	const nodes: XmlNode[] = [];
	const open: { element: XmlElement; at: number }[] = [];
	let root: XmlElement | null = null;
	let elements = 0;
	let depth = 0;
	let at = 0;
	const add = (node: XmlNode) => (open.length ? open[open.length - 1].element.children : nodes).push(node);

	while (at < source.length) {
		const start = source.indexOf("<", at);
		const end = start < 0 ? source.length : start;
		if (end > at) {
			const raw = source.slice(at, end);
			if (open.length) {
				const closing = raw.indexOf("]]>");
				if (closing >= 0) fail("]]> is not allowed in text. Write ]]&gt;.", at + closing);
				add({ kind: "text", raw, value: resolve(raw, at) });
			} else if (raw.trim()) fail(root ? "There is text after the end of the root element." : "There is text before the first element.", at + raw.search(/\S/));
		}
		if (start < 0) break;
		if (source.startsWith("<!--", start)) {
			const close = source.indexOf("-->", start + 4);
			if (close < 0) fail("This comment is never closed with -->.", start);
			const inner = source.slice(start + 4, close);
			if (inner.includes("--")) fail("Two hyphens in a row are not allowed inside a comment.", start + 4 + inner.indexOf("--"));
			at = close + 3;
			add({ kind: "comment", raw: source.slice(start, at) });
		} else if (source.startsWith("<![CDATA[", start)) {
			if (!open.length) fail("A CDATA section has to be inside an element.", start);
			const close = source.indexOf("]]>", start);
			if (close < 0) fail("This CDATA section is never closed with ]]>.", start);
			at = close + 3;
			add({ kind: "cdata", raw: source.slice(start, at), value: source.slice(start + 9, close) });
		} else if (source.startsWith("<?", start)) {
			const close = source.indexOf("?>", start);
			if (close < 0) fail("This instruction is never closed with ?>.", start);
			if (/^<\?xml\s/i.test(source.slice(start, start + 6)) && start > 0) fail("The XML declaration has to be the very first thing in the file, without a space or line before it.", start);
			at = close + 2;
			add({ kind: "instruction", raw: source.slice(start, at) });
		} else if (source.startsWith("<!DOCTYPE", start)) {
			if (root || open.length) fail("The DOCTYPE has to stand before the first element.", start);
			let inside = false;
			let quote = "";
			at = start + 9;
			for (; at < source.length; at++) {
				const sign = source[at];
				if (quote) quote = sign === quote ? "" : quote;
				else if (sign === '"' || sign === "'") quote = sign;
				else if (sign === "[") inside = true;
				else if (sign === "]") inside = false;
				else if (sign === ">" && !inside) break;
			}
			if (at >= source.length) fail("This DOCTYPE is never closed.", start);
			at++;
			const raw = source.slice(start, at);
			// Entities of the file itself. Nested ones stay as written, so a small file cannot grow into gigabytes.
			for (const [, name, first, second] of raw.matchAll(/<!ENTITY\s+([^\s%"']+)\s+(?:"([^"]*)"|'([^']*)')\s*>/g)) if (!entities.has(name)) entities.set(name, first ?? second);
			add({ kind: "doctype", raw });
		} else if (source[start + 1] === "!") {
			fail("Only comments, CDATA sections and the DOCTYPE start with <!.", start);
		} else if (source[start + 1] === "/") {
			const name = nameAt(start + 2, "The name of a closing tag");
			const last = open.pop();
			if (!last) return fail(`</${name}> closes a tag that was never opened.`, start);
			if (last.element.name !== name) {
				const line = source.slice(0, last.at).split("\n").length;
				fail(`</${name}> does not match <${last.element.name}>, which was opened on line ${line}. XML tells capitals and small letters apart.`, start);
			}
			at = start + 2 + name.length;
			while (/\s/.test(source[at] ?? "")) at++;
			if (source[at] !== ">") fail(`The closing tag </${name}> has no >.`, at);
			at++;
		} else {
			const name = nameAt(start + 1, "A tag name");
			if (root && !open.length) fail(`<${name}> is a second root element. An XML document has exactly one.`, start);
			const element: XmlElement = { kind: "element", name, attributes: [], children: [] };
			add(element);
			root ??= element;
			elements++;
			at = start + 1 + name.length;
			for (;;) {
				const from = at;
				while (/\s/.test(source[at] ?? "")) at++;
				if (at >= source.length) fail(`The tag <${name}> has no >.`, start);
				if (source[at] === ">") {
					at++;
					open.push({ element, at: start });
					depth = Math.max(depth, open.length);
					if (open.length > MAX_DEPTH) fail(`Elements are nested more than ${MAX_DEPTH} deep.`, start);
					break;
				}
				if (source.startsWith("/>", at)) {
					at += 2;
					depth = Math.max(depth, open.length + 1);
					break;
				}
				const attribute = nameAt(at, "An attribute name");
				if (from === at) fail(`A space is missing before the attribute ${attribute}.`, at);
				if (element.attributes.some((item) => item.name === attribute)) fail(`The attribute ${attribute} stands twice in <${name}>.`, at);
				at += attribute.length;
				while (/\s/.test(source[at] ?? "")) at++;
				if (source[at] !== "=") fail(`The attribute ${attribute} has no value.`, at);
				at++;
				while (/\s/.test(source[at] ?? "")) at++;
				const quote = source[at];
				if (quote !== '"' && quote !== "'") fail(`The value of ${attribute} needs quotation marks.`, at);
				const close = source.indexOf(quote, at + 1);
				if (close < 0) fail(`The value of ${attribute} has no closing quotation mark.`, at);
				const raw = source.slice(at + 1, close);
				if (raw.includes("<")) fail("Inside an attribute, < has to be written as &lt;.", at + 1 + raw.indexOf("<"));
				element.attributes.push({ name: attribute, value: resolve(raw, at + 1).replace(/[\t\n\r]/g, " "), raw: source.slice(at, close + 1) });
				at = close + 1;
			}
		}
	}
	const last = open.pop();
	if (last) fail(`<${last.element.name}> is never closed.`, last.at);
	if (!root) return fail("There is no element. XML needs one root element, such as <items>…</items>.", 0);
	return { nodes, root, elements, depth };
}

/* --------------------------------------------------------------- printing */

const hasText = (element: XmlElement) => element.children.some((child) => child.kind === "cdata" || (child.kind === "text" && child.raw.trim() !== ""));
const keepsSpace = (element: XmlElement) => element.attributes.some((item) => item.name === "xml:space" && item.value === "preserve");

const openTag = (element: XmlElement, close: string) => `<${element.name}${element.attributes.map((item) => ` ${item.name}=${item.raw}`).join("")}${close}`;

/** Exactly as in the source, apart from spaces inside tags. */
function verbatim(node: XmlNode, comments: boolean): string {
	if (node.kind === "comment") return comments ? node.raw : "";
	if (node.kind !== "element") return node.raw;
	if (!node.children.length) return openTag(node, "/>");
	return `${openTag(node, ">")}${node.children.map((child) => verbatim(child, comments)).join("")}</${node.name}>`;
}

export interface PrintOptions {
	/** Spaces or a tab for each level. An empty text prints one line. */
	indent: string;
	comments?: boolean;
}

/**
 * Only the space between tags changes. An element that holds words is printed as it was,
 * because there every space can matter: <b>a</b> <i>b</i> is not <b>a</b><i>b</i>.
 */
export function printXml(document: XmlDocument, { indent, comments = true }: PrintOptions): string {
	const line = indent ? "\n" : "";
	const print = (node: XmlNode, level: number): string => {
		const pad = indent.repeat(level);
		if (node.kind !== "element") return node.kind === "text" ? "" : pad + verbatim(node, comments);
		const inside = node.children.filter((child) => comments || child.kind !== "comment");
		if (!inside.some((child) => child.kind !== "text" || child.raw.trim() !== "") && !keepsSpace(node)) {
			// <a>  </a> may be meant that way, so only a tag without content becomes <a/>.
			return pad + (node.children.length ? `${openTag(node, ">")}${indent ? inside.map((child) => (child.kind === "text" && !child.raw.includes("\n") ? child.raw : "")).join("") : ""}</${node.name}>` : openTag(node, "/>"));
		}
		if (hasText(node) || keepsSpace(node)) return pad + verbatim(node, comments);
		const children = inside.filter((child) => child.kind !== "text").map((child) => print(child, level + 1));
		return `${pad}${openTag(node, ">")}${line}${children.join(line)}${line}${pad}</${node.name}>`;
	};
	return document.nodes.filter((node) => node.kind !== "text" && (comments || node.kind !== "comment")).map((node) => print(node, 0)).join(line);
}

/* ----------------------------------------------------------------- values */

export interface ValueOptions {
	/** Put in front of attribute names, so that they never collide with child elements. */
	attributePrefix: string;
	/** Turn 12, 1.5, true and false into values. Codes such as 007 stay text. */
	typed: boolean;
	/** Make every child element a list, so that one <item> and several look the same. */
	alwaysLists: boolean;
	/** Drop namespace prefixes: soap:Body becomes Body. */
	dropPrefixes: boolean;
}

const typedText = (value: string) => {
	if (/^(?:true|false)$/.test(value)) return value === "true";
	if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(value) && String(Number(value)) === value) return Number(value);
	return value;
};

/** Attributes, child elements and text as one value. Children of the same name become a list. */
export function xmlValue(element: XmlElement, options: ValueOptions): unknown {
	const rename = (name: string) => (options.dropPrefixes ? name.slice(name.indexOf(":") + 1) : name);
	const read = (text: string) => (options.typed ? typedText(text) : text);
	const convert = (node: XmlElement): unknown => {
		const result = new Map<string, unknown>();
		for (const item of node.attributes) {
			if (options.dropPrefixes && /^xmlns(?::|$)/.test(item.name)) continue;
			result.set(options.attributePrefix + rename(item.name), read(item.value));
		}
		let text = "";
		for (const child of node.children) {
			if (child.kind === "text" || child.kind === "cdata") text += child.value;
			if (child.kind !== "element") continue;
			const name = rename(child.name);
			const value = convert(child);
			if (!result.has(name)) result.set(name, options.alwaysLists ? [value] : value);
			else {
				const known = result.get(name);
				if (Array.isArray(known)) known.push(value);
				else result.set(name, [known, value]);
			}
		}
		const words = keepsSpace(node) || node.children.some((child) => child.kind === "cdata") ? text : text.trim();
		if (result.size === 0) return words === "" && !options.typed ? "" : words === "" ? null : read(words);
		if (words.trim()) result.set("#text", read(words));
		return Object.fromEntries(result);
	};
	return { [rename(element.name)]: convert(element) };
}

/* ------------------------------------------------------- values to markup */

export const escapeXml = (value: string) =>
	value
		.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "\ufffd")
		.replace(/[&<>]/g, (sign) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[sign] ?? sign)
		.replace(/\r/g, "&#13;");
export const escapeAttribute = (value: string) => escapeXml(value).replace(/"/g, "&quot;").replace(/\t/g, "&#9;").replace(/\n/g, "&#10;");

/** A key as an element name: signs and spaces become underscores, and it never starts with a digit. */
export function elementName(key: string): string {
	const name = key.trim().normalize("NFC").replace(/[^\p{L}\p{M}\p{N}_.:-]+/gu, "_").replace(/^:+|:+$|:(?=.*:)/g, "_") || "_";
	return /^[\p{L}_]/u.test(name) && !/^xml(?!:)/i.test(name) ? name : `_${name}`;
}
