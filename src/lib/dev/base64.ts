/** Base64 and Base64url (RFC 4648 sections 4 and 5), working on bytes. */

const CHUNK = 0x8000;

export interface EncodeOptions {
	/** Use "-" and "_" instead of "+" and "/", and leave out the "=" padding. */
	urlSafe?: boolean;
	/** Break lines after this many characters (76 for MIME, 64 for PEM). 0 keeps one line. */
	lineLength?: number;
}

export function encodeBase64(bytes: Uint8Array, { urlSafe = false, lineLength = 0 }: EncodeOptions = {}): string {
	const parts: string[] = [];
	for (let i = 0; i < bytes.length; i += CHUNK) {
		parts.push(String.fromCharCode(...bytes.subarray(i, i + CHUNK)));
	}
	let result = btoa(parts.join(""));
	if (urlSafe) result = result.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
	return lineLength > 0 ? result.replace(new RegExp(`(.{${lineLength}})(?=.)`, "g"), "$1\n") : result;
}

export interface DecodedBase64 {
	bytes: Uint8Array;
	/** The decoded bytes as text, or null when they are not valid UTF-8 text. */
	text: string | null;
	/** Media type: from the data URL if there was one, otherwise guessed from the first bytes. */
	mime: string | null;
	extension: string;
	/** Plain-language list of what had to be repaired before decoding. */
	notes: string[];
}

const SIGNATURES: { bytes: number[]; offset?: number; mime: string; extension: string }[] = [
	{ bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], mime: "image/png", extension: "png" },
	{ bytes: [0xff, 0xd8, 0xff], mime: "image/jpeg", extension: "jpg" },
	{ bytes: [0x47, 0x49, 0x46, 0x38], mime: "image/gif", extension: "gif" },
	{ bytes: [0x57, 0x45, 0x42, 0x50], offset: 8, mime: "image/webp", extension: "webp" },
	{ bytes: [0x25, 0x50, 0x44, 0x46, 0x2d], mime: "application/pdf", extension: "pdf" },
	{ bytes: [0x50, 0x4b, 0x03, 0x04], mime: "application/zip", extension: "zip" },
	{ bytes: [0x1f, 0x8b], mime: "application/gzip", extension: "gz" },
	{ bytes: [0x77, 0x4f, 0x46, 0x32], mime: "font/woff2", extension: "woff2" },
	{ bytes: [0x49, 0x44, 0x33], mime: "audio/mpeg", extension: "mp3" },
];

const EXTENSIONS: Record<string, string> = {
	"image/svg+xml": "svg",
	"text/plain": "txt",
	"text/html": "html",
	"text/css": "css",
	"text/csv": "csv",
	"application/json": "json",
	"application/javascript": "js",
	"text/javascript": "js",
};

function sniff(bytes: Uint8Array) {
	return SIGNATURES.find(({ bytes: magic, offset = 0 }) => magic.every((byte, i) => bytes[offset + i] === byte));
}

function readText(bytes: Uint8Array): string | null {
	try {
		const text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
		// Control characters other than tab and line ends mean binary data, not text.
		return /[\u0000-\u0008\u000e-\u001f]/.test(text) ? null : text;
	} catch {
		return null;
	}
}

export function decodeBase64(input: string): DecodedBase64 {
	const notes: string[] = [];
	let source = input.trim();
	let mime: string | null = null;

	const dataUrl = /^data:([^,]*),/i.exec(source);
	if (dataUrl) {
		if (!/;\s*base64\s*$/i.test(dataUrl[1])) throw new Error("This data URL is not Base64. Its content is percent-encoded text.");
		mime = dataUrl[1].split(";")[0].trim().toLowerCase() || "text/plain";
		source = source.slice(dataUrl[0].length);
		notes.push("Removed the data URL prefix.");
	}
	const armor = /^-----BEGIN [^-]+-----([\s\S]*?)-----END [^-]+-----$/.exec(source);
	if (armor) {
		source = armor[1].trim();
		notes.push("Removed the BEGIN and END lines.");
	}
	if (/%(?:2B|2F|3D)/i.test(source)) {
		source = source.replace(/%2B/gi, "+").replace(/%2F/gi, "/").replace(/%3D/gi, "=");
		notes.push("Undid the URL percent-encoding of +, / or =.");
	}
	const compact = source.replace(/\s+/g, "");
	if (compact.length !== source.length) notes.push("Ignored spaces and line breaks.");
	if (/[-_]/.test(compact)) notes.push("Read as the URL-safe alphabet (- and _).");

	const standard = compact.replace(/-/g, "+").replace(/_/g, "/");
	const invalid = /[^A-Za-z0-9+/=]/u.exec(standard);
	if (invalid) {
		throw new Error(`“${invalid[0]}” at character ${invalid.index + 1} is not a Base64 character. Allowed: A–Z, a–z, 0–9, + and / (or - and _), with = only at the end.`);
	}
	const body = standard.replace(/=+$/, "");
	if (body.includes("=")) {
		throw new Error(`There is an = at character ${body.indexOf("=") + 1}, before the end. Two Base64 values may have been joined; decode them one at a time.`);
	}
	if (body.length % 4 === 1) {
		throw new Error(`${body.length} Base64 characters cannot be decoded: one character is missing or extra. The text was probably cut off when it was copied.`);
	}
	const needed = (4 - (body.length % 4)) % 4;
	const present = standard.length - body.length;
	if (present < needed) notes.push(`Added the missing = padding (${needed - present}).`);
	else if (present > needed) notes.push("Ignored extra = padding.");

	const binary = atob(body + "=".repeat(needed));
	const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
	const found = sniff(bytes);
	const text = found ? null : readText(bytes);
	if (!mime && found) mime = found.mime;
	const extension = found?.extension ?? (mime ? (EXTENSIONS[mime] ?? "bin") : text === null ? "bin" : "txt");
	return { bytes, text, mime, extension, notes };
}

/** Hex dump of the first bytes: offset, hex pairs, printable ASCII. */
export function hexDump(bytes: Uint8Array, rows = 16): string {
	const lines: string[] = [];
	for (let offset = 0; offset < Math.min(bytes.length, rows * 8); offset += 8) {
		const row = Array.from(bytes.subarray(offset, offset + 8));
		const pairs = row.map((byte) => byte.toString(16).padStart(2, "0")).join(" ");
		const ascii = row.map((byte) => (byte >= 32 && byte < 127 ? String.fromCharCode(byte) : ".")).join("");
		lines.push(`${offset.toString(16).padStart(4, "0")}  ${pairs.padEnd(23)}  ${ascii}`);
	}
	return lines.join("\n");
}
