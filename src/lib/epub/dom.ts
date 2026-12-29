/**
 * Small DOM helpers for reading EPUB documents. They use only the calls that
 * both the browser's DOMParser and a plain XML DOM (used in unit tests) offer.
 * Documents made by DOMParser are inert: scripts never run and nothing loads.
 */

export interface DomParserLike {
	parseFromString(source: string, mimeType: string): unknown;
}

export const ELEMENT = 1;
export const TEXT = 3;
export const CDATA = 4;

export function localName(node: Node): string {
	return ((node as Element).localName || node.nodeName || "").replace(/^.*:/, "").toLowerCase();
}

export function attr(el: Element, name: string): string {
	const direct = el.getAttribute(name);
	if (direct) return direct;
	// Prefixes vary ("opf:role", "xlink:href"), so fall back to the local part.
	const wanted = name.toLowerCase();
	for (let i = 0; i < el.attributes.length; i++) {
		const a = el.attributes[i];
		if (a.name.replace(/^.*:/, "").toLowerCase() === wanted) return a.value;
	}
	return "";
}

export function childElements(node: Node, name?: string): Element[] {
	const out: Element[] = [];
	for (let c = node.firstChild; c; c = c.nextSibling) {
		if (c.nodeType === ELEMENT && (!name || localName(c) === name)) out.push(c as Element);
	}
	return out;
}

/** All descendants with this local name, whatever their namespace prefix. */
export function descendants(node: Document | Element, name: string): Element[] {
	const list = node.getElementsByTagNameNS("*", name);
	const out: Element[] = [];
	for (let i = 0; i < list.length; i++) out.push(list[i]);
	return out;
}

export function textOf(node: Node | null | undefined): string {
	return (node?.textContent ?? "").replace(/\s+/g, " ").trim();
}

/** Turns file bytes into text, following the byte order mark or the XML declaration. */
export function decodeText(bytes: Uint8Array): string {
	let label = "utf-8";
	if (bytes[0] === 0xff && bytes[1] === 0xfe) label = "utf-16le";
	else if (bytes[0] === 0xfe && bytes[1] === 0xff) label = "utf-16be";
	else {
		let head = "";
		for (let i = 0; i < Math.min(bytes.length, 1024); i++) head += String.fromCharCode(bytes[i]);
		label = /^\s*(?:\xef\xbb\xbf)?\s*<\?xml[^>]*encoding=["']([\w-]+)["']/i.exec(head)?.[1] ?? "utf-8";
	}
	try {
		return new TextDecoder(label).decode(bytes).replace(/^\ufeff/, "");
	} catch {
		return new TextDecoder("utf-8").decode(bytes).replace(/^\ufeff/, "");
	}
}

function tryParse(parser: DomParserLike, source: string, mime: string): Document | null {
	try {
		const doc = parser.parseFromString(source, mime) as Document;
		if (!doc?.documentElement || doc.getElementsByTagName("parsererror").length > 0) return null;
		return doc;
	} catch {
		return null;
	}
}

/**
 * Parses XML. The DOCTYPE is dropped first, so entity definitions inside a file
 * cannot expand into gigabytes of text.
 */
export function parseXml(parser: DomParserLike, source: string): Document | null {
	const clean = source.replace(/<!DOCTYPE[^>[]*(?:\[[\s\S]*?\]\s*)?>/i, "").trimStart();
	return tryParse(parser, clean, "application/xml");
}

const XML_ENTITIES = new Set(["amp", "lt", "gt", "quot", "apos"]);

/** Parses a content document: strict XHTML first, forgiving HTML when the markup is broken. */
export function parseXhtml(parser: DomParserLike, source: string): Document | null {
	// Without a DOCTYPE, names such as &nbsp; and &eacute; are unknown to an XML parser.
	const known = new Map<string, string>();
	const numeric = source.replace(/&([A-Za-z][A-Za-z0-9]{1,31});/g, (whole, name: string) => {
		if (XML_ENTITIES.has(name)) return whole;
		let value = known.get(name);
		if (value === undefined) {
			const decoded = tryParse(parser, `<!DOCTYPE html><html><body>&${name};</body></html>`, "text/html")?.documentElement.textContent ?? "";
			value = decoded && !decoded.includes("&") ? [...decoded].map((c) => `&#${c.codePointAt(0)};`).join("") : `&amp;${name};`;
			known.set(name, value);
		}
		return value;
	});
	return parseXml(parser, numeric) ?? tryParse(parser, source, "text/html");
}

/** Finds an element by local name directly below the root, e.g. head or body. */
export function rootChild(doc: Document, name: string): Element | null {
	return childElements(doc.documentElement, name)[0] ?? descendants(doc, name)[0] ?? null;
}
