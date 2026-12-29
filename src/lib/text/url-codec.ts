/** Percent-encoding for values, whole addresses and form data, and a decoder that reports what it could not read. */

export type UrlEncodeKind = "value" | "address" | "form";

const wellFormed = (text: string) => text.replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, "\ufffd");

export function encodeUrl(text: string, kind: UrlEncodeKind, strict = false): string {
	const source = wellFormed(text);
	switch (kind) {
		case "form":
			return new URLSearchParams([["", source]]).toString().slice(1);
		case "address":
			// Codes that are already in the address stay as they are: %20 must not become %2520.
			return encodeURI(source).replace(/%25([0-9a-f]{2})/gi, "%$1").replace(/%5B/g, "[").replace(/%5D/g, "]");
		case "value": {
			const encoded = encodeURIComponent(source);
			return strict ? encoded.replace(/[!'()*]/g, (sign) => `%${sign.charCodeAt(0).toString(16).toUpperCase()}`) : encoded;
		}
	}
}

export interface UrlDecoded {
	text: string;
	/** Runs of codes that are not UTF-8 and were read as Windows-1252. */
	legacy: string[];
	/** Percent signs that start no code. */
	stray: number;
	/** The result still holds codes: the text was encoded twice. */
	again: boolean;
	plus: number;
}

export function decodeUrl(text: string, plusIsSpace: boolean): UrlDecoded {
	const legacy: string[] = [];
	const plus = plusIsSpace ? (text.match(/\+/g) ?? []).length : 0;
	const source = plusIsSpace ? text.replace(/\+/g, " ") : text;
	const output = source.replace(/(?:%[0-9a-f]{2})+/gi, (run) => {
		try {
			return decodeURIComponent(run);
		} catch {
			legacy.push(run);
			const bytes = Uint8Array.from(run.match(/[0-9a-f]{2}/gi) ?? [], (pair) => Number.parseInt(pair, 16));
			return new TextDecoder("windows-1252").decode(bytes);
		}
	});
	return { text: output, legacy, plus, stray: (source.match(/%(?![0-9a-f]{2})/gi) ?? []).length, again: /%(?:[2-7][0-9a-f]|[c-f][0-9a-f]%[89ab][0-9a-f])/i.test(output) && /%25/i.test(source) };
}

/** The parts after "?" of one address, decoded. */
export function queryParts(address: string): { name: string; value: string }[] {
	const start = address.indexOf("?");
	if (start < 0 || /\n/.test(address.trim())) return [];
	const query = address.slice(start + 1).split("#")[0].trim();
	if (!query.includes("=")) return [];
	return query.split("&").filter(Boolean).map((pair) => {
		const at = pair.indexOf("=");
		return { name: decodeUrl(at < 0 ? pair : pair.slice(0, at), true).text, value: at < 0 ? "" : decodeUrl(pair.slice(at + 1), true).text };
	});
}
