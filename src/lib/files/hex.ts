/** Reading, searching and explaining raw bytes. */

const hex2 = (byte: number) => byte.toString(16).padStart(2, "0");
export const printable = (byte: number) => (byte >= 32 && byte <= 126 ? String.fromCharCode(byte) : ".");
export const showOffset = (offset: number) => offset.toString(16).padStart(8, "0");

/** The layout of `hexdump -C`, without its short form for repeated lines. */
export function dump(bytes: Uint8Array, start: number, perRow = 16): string {
	const lines: string[] = [];
	for (let i = 0; i < bytes.length; i += perRow) {
		const row = bytes.subarray(i, i + perRow);
		let cells = "";
		for (let c = 0; c < perRow; c++) cells += `${c < row.length ? hex2(row[c]) : "  "} ${c % 8 === 7 ? " " : ""}`;
		lines.push(`${showOffset(start + i)}  ${cells}|${Array.from(row, printable).join("")}|`);
	}
	return lines.join("\n");
}

/** Reads "4096", "0x1000" or "1000h". Returns null if it is not an offset. */
export function parseOffset(text: string): number | null {
	const value = text.trim().replace(/[,_\s]/g, "");
	const hex = /^0x([\da-f]+)$/i.exec(value) ?? /^([\da-f]+)h$/i.exec(value);
	const number = hex ? Number.parseInt(hex[1], 16) : /^\d+$/.test(value) ? Number(value) : Number.NaN;
	return Number.isSafeInteger(number) ? number : null;
}

export type SearchMode = "text" | "utf16" | "hex";

/** Turns the search field into bytes, or throws with a hint. */
export function parseNeedle(text: string, mode: SearchMode): Uint8Array {
	if (mode === "hex") {
		const digits = text.replace(/0x|[\s,:-]/gi, "");
		if (!digits) throw new Error("Enter hex bytes, for example 89 50 4E 47.");
		if (/[^\da-f]/i.test(digits)) throw new Error("Hex bytes use only the digits 0 to 9 and the letters A to F.");
		if (digits.length % 2 === 1) throw new Error("Each byte needs two hex digits, so write 0A instead of A.");
		return Uint8Array.from(digits.match(/../g), (pair) => Number.parseInt(pair, 16));
	}
	if (!text) throw new Error("Enter some text to look for.");
	if (mode === "text") return new TextEncoder().encode(text);
	const bytes = new Uint8Array(text.length * 2);
	for (let i = 0; i < text.length; i++) new DataView(bytes.buffer).setUint16(i * 2, text.charCodeAt(i), true);
	return bytes;
}

const lower = (byte: number) => (byte >= 65 && byte <= 90 ? byte + 32 : byte);

/** First position of `needle` at or after `from`, or -1. With `anyCase`, the letters A to Z match in both cases. */
export function indexOfBytes(bytes: Uint8Array, needle: Uint8Array, from = 0, anyCase = false): number {
	const end = bytes.length - needle.length;
	if (!anyCase) {
		for (let i = bytes.indexOf(needle[0], from); i >= 0 && i <= end; i = bytes.indexOf(needle[0], i + 1)) {
			let n = 1;
			while (n < needle.length && bytes[i + n] === needle[n]) n++;
			if (n === needle.length) return i;
		}
		return -1;
	}
	const wanted = needle.map(lower);
	const [small, capital] = [wanted[0], wanted[0] >= 97 && wanted[0] <= 122 ? wanted[0] - 32 : wanted[0]];
	for (let i = from; i <= end; i++) {
		if (bytes[i] !== small && bytes[i] !== capital) continue;
		let n = 1;
		while (n < wanted.length && lower(bytes[i + n]) === wanted[n]) n++;
		if (n === wanted.length) return i;
	}
	return -1;
}

/** Searches a file piece by piece, so that its size does not matter. Matches across piece borders are found too. */
export async function findInBlob(blob: Blob, needle: Uint8Array, from: number, anyCase: boolean, control: { cancelled: () => boolean; progress?: (done: number) => void }, piece = 4_000_000): Promise<number> {
	for (let at = from; at + needle.length <= blob.size; at += piece) {
		if (control.cancelled()) return -1;
		control.progress?.(at);
		const bytes = new Uint8Array(await blob.slice(at, at + piece + needle.length - 1).arrayBuffer());
		const found = indexOfBytes(bytes, needle, 0, anyCase);
		if (found >= 0) return at + found;
	}
	return -1;
}

export interface Reading {
	label: string;
	value: string;
}

/** What the bytes from a position on mean as numbers, text and time. */
export function inspect(bytes: Uint8Array, little: boolean): Reading[] {
	if (bytes.length === 0) return [];
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	const has = (size: number) => bytes.length >= size;
	const none = "past the end";
	const readings: Reading[] = [
		{ label: "Binary", value: bytes[0].toString(2).padStart(8, "0") },
		{ label: "8-bit", value: `${view.getUint8(0)} unsigned, ${view.getInt8(0)} signed` },
		{ label: "16-bit", value: has(2) ? `${view.getUint16(0, little)} unsigned, ${view.getInt16(0, little)} signed` : none },
		{ label: "32-bit", value: has(4) ? `${view.getUint32(0, little)} unsigned, ${view.getInt32(0, little)} signed` : none },
		{ label: "64-bit", value: has(8) ? `${view.getBigUint64(0, little)} unsigned, ${view.getBigInt64(0, little)} signed` : none },
		{ label: "32-bit float", value: has(4) ? String(Number(view.getFloat32(0, little).toPrecision(9))) : none },
		{ label: "64-bit float", value: has(8) ? String(view.getFloat64(0, little)) : none },
		{ label: "UTF-8 character", value: characterAt(bytes) },
		{ label: "Unix time", value: has(4) ? new Date(view.getUint32(0, little) * 1000).toISOString().replace(".000Z", " UTC").replace("T", " ") : none },
	];
	return readings;
}

function characterAt(bytes: Uint8Array): string {
	const first = bytes[0];
	const size = first < 0x80 ? 1 : first >= 0xc2 && first < 0xe0 ? 2 : first >= 0xe0 && first < 0xf0 ? 3 : first >= 0xf0 && first < 0xf5 ? 4 : 0;
	if (size === 0) return "none starts here";
	try {
		const text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes.subarray(0, size));
		const code = `U+${text.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")}`;
		return /[\p{C}\p{Z}]/u.test(text) ? code : `${text} (${code})`;
	} catch {
		return "none starts here";
	}
}
