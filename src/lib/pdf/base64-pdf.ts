/** Finds the Base64 text in what people paste and says what the decoded data really is. */
import { damagedMessage, PdfFileError } from "./open-pdf";

const isBase64 = /^[A-Za-z0-9+/]*={0,2}$/;

/** Takes the Base64 out of a data URL, a quoted string, a JSON value or a mail part. */
export function extractBase64(input: string): string {
	let text = input.replace(/^\ufeff/, "").trim();
	if (!text) throw new PdfFileError("Paste Base64 text or choose a file that holds it.");
	if (text.startsWith("%PDF-")) throw new PdfFileError("This is already a PDF, not Base64 text. There is nothing to decode.");
	// Code and JSON write line breaks and slashes with a backslash.
	text = text.replace(/\\[rn]/g, "").replace(/\\\//g, "/").replace(/\\u002b/gi, "+").replace(/\\u003d/gi, "=");
	const url = /data:([^,;\s]*)(?:;[^,;\s]+)*,/i.exec(text);
	if (url) {
		if (!/;base64,$/i.test(url[0])) throw new PdfFileError("This data URL is not Base64. It has to start with data:application/pdf;base64,");
		text = text.slice(url.index + url[0].length);
		// The URL ends at the quote or bracket that closes it in HTML, CSS or JSON.
		text = text.split(/["'`)<>]/)[0];
	} else {
		text = text.replace(/^-----BEGIN [^-]+-----|-----END [^-]+-----$/g, "").trim();
		const quoted = [...text.matchAll(/(["'`])([A-Za-z0-9+/=_\-\s%]{40,})\1/g)].map((match) => match[2]).sort((a, b) => b.length - a.length)[0];
		text = quoted ?? text.replace(/^["'`]+|["'`,;]+$/g, "");
	}
	if (/%[0-9a-f]{2}/i.test(text)) text = text.replace(/%2b/gi, "+").replace(/%2f/gi, "/").replace(/%3d/gi, "=").replace(/%0[ad]/gi, "");
	const clean = text.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
	const body = clean.replace(/=+$/, "");
	if (!isBase64.test(clean) || !body) {
		const wrong = /[^A-Za-z0-9+/=]/.exec(clean)?.[0];
		throw new PdfFileError(wrong ? `This is not Base64: it contains "${wrong}". Base64 uses only letters, digits, +, / and =.` : "This is not Base64: there is more text after the = signs at the end. Paste one file at a time.");
	}
	if (body.length % 4 === 1) throw new PdfFileError("The Base64 text is cut off: one character is left over at the end. Copy the whole text again.");
	return body;
}

export function decodeBase64(body: string): Uint8Array {
	const binary = atob(body);
	const bytes = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
	return bytes;
}

/** What decoded data that is not a PDF looks like, for the message. */
export function describeData(bytes: Uint8Array): string {
	const head = String.fromCharCode(...bytes.subarray(0, 512));
	if (head.startsWith("\x89PNG")) return "a PNG picture";
	if (head.startsWith("\xff\xd8\xff")) return "a JPEG picture";
	if (head.startsWith("GIF8")) return "a GIF picture";
	if (head.startsWith("PK\x03\x04")) return "a ZIP archive, which can also be a Word, Excel or PowerPoint file";
	if (head.startsWith("\x1f\x8b")) return "gzip data, so it has to be unpacked before it can be a PDF";
	if (head.startsWith("JVBER")) return "Base64 again. The PDF was encoded twice: decode the text once, then paste the result here";
	if (/^\s*<(!doctype|html|\?xml)/i.test(head)) return "a web page or XML. The download may have returned an error page";
	if (/^\s*[{[]/.test(head)) return "JSON text";
	return /^[\x09\x0a\x0d\x20-\x7e]*$/.test(head) ? "plain text" : "data of another kind";
}

/** Checks the decoded bytes and returns the PDF without anything that came before it. */
export function pdfFromBytes(bytes: Uint8Array): Uint8Array {
	const head = new TextDecoder("latin1").decode(bytes.subarray(0, 1024));
	const start = head.indexOf("%PDF-");
	if (start < 0) throw new PdfFileError(`This is valid Base64, but not of a PDF. It decodes to ${describeData(bytes)}.`);
	const tail = new TextDecoder("latin1").decode(bytes.subarray(Math.max(0, bytes.length - 2048)));
	if (!tail.includes("%%EOF")) throw new PdfFileError("The PDF is cut off: its end is missing. Copy the whole Base64 text again. Consoles, spreadsheet cells and log files often shorten long text.");
	return start ? bytes.subarray(start) : bytes;
}

export function pdfFileName(wanted: string | undefined, fileName: string | undefined): string {
	const base = wanted?.trim() || (fileName ?? "").replace(/(\.pdf)?\.[^.]+$/i, "") || "decoded";
	const safe = base.replace(/[\x00-\x1f\x7f\\/:*?"<>|]/g, "_");
	return /\.pdf$/i.test(safe) ? safe : `${safe}.pdf`;
}

type Opened = { numPages: number };

/**
 * Decodes the text and opens the PDF once to make sure that it works. "open"
 * is passed in, so that this file does not need a browser.
 */
export async function base64ToPdf(source: string, name: string, open: (bytes: Uint8Array) => Promise<Opened>): Promise<{ bytes: Uint8Array; text: string }> {
	const bytes = pdfFromBytes(decodeBase64(extractBase64(source)));
	const size = bytes.length < 1_000_000 ? `${(bytes.length / 1000).toFixed(1)} KB` : `${(bytes.length / 1_000_000).toFixed(2)} MB`;
	try {
		const { numPages } = await open(bytes);
		return { bytes, text: `${numPages} ${numPages === 1 ? "page" : "pages"}, ${size} (${bytes.length.toLocaleString("en-US")} bytes). The PDF opens without errors.` };
	} catch (error) {
		if ((error as { name?: string })?.name === "PasswordException") return { bytes, text: `${size} (${bytes.length.toLocaleString("en-US")} bytes). The PDF needs a password to open, so its pages were not checked.` };
		throw new PdfFileError(damagedMessage(name).replace("Download or copy the file again.", "Copy the Base64 text again."));
	}
}
