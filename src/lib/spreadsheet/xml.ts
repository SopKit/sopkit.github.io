/** A small forward-only XML scanner. Worksheets can hold millions of elements, so no tree is built. */

export type Attributes = Record<string, string>;

export interface XmlHandler {
	open?(name: string, attributes: Attributes): void;
	close?(name: string): void;
	text?(value: string): void;
}

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

export function decodeEntities(value: string): string {
	if (!value.includes("&")) return value;
	return value.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (all, hex, decimal, name) => {
		if (name) return NAMED[name] ?? all;
		const code = Number.parseInt(hex ?? decimal, hex ? 16 : 10);
		return code <= 0x10ffff ? String.fromCodePoint(code) : "";
	});
}

const local = (name: string) => name.slice(name.indexOf(":") + 1);

function attributesOf(source: string): Attributes {
	const found: Attributes = {};
	const pattern = /([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
	for (let match = pattern.exec(source); match; match = pattern.exec(source)) {
		if (!match[1].startsWith("xmlns")) found[local(match[1])] = decodeEntities(match[2] ?? match[3]);
	}
	return found;
}

/** Reports elements in document order. Namespace prefixes are dropped from all names. */
export function scanXml(source: string, handler: XmlHandler): void {
	let at = 0;
	while (at < source.length) {
		const start = source.indexOf("<", at);
		if (start < 0) break;
		if (start > at) handler.text?.(decodeEntities(source.slice(at, start)));
		if (source.startsWith("<!--", start)) {
			const end = source.indexOf("-->", start);
			at = end < 0 ? source.length : end + 3;
			continue;
		}
		if (source.startsWith("<![CDATA[", start)) {
			const end = source.indexOf("]]>", start);
			handler.text?.(source.slice(start + 9, end < 0 ? undefined : end));
			at = end < 0 ? source.length : end + 3;
			continue;
		}
		const end = source.indexOf(">", start);
		if (end < 0) break;
		at = end + 1;
		const first = source[start + 1];
		if (first === "?" || first === "!") continue;
		if (first === "/") {
			handler.close?.(local(source.slice(start + 2, end).trim()));
			continue;
		}
		const empty = source[end - 1] === "/";
		const body = source.slice(start + 1, empty ? end - 1 : end);
		const space = body.search(/\s/);
		const name = local(space < 0 ? body : body.slice(0, space));
		handler.open?.(name, space < 0 ? {} : attributesOf(body.slice(space)));
		if (empty) handler.close?.(name);
	}
}
