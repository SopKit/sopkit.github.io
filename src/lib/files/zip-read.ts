/**
 * Reads ZIP archives from a file on the device, piece by piece: first the table
 * of contents at the end, then only the bytes of the entries that are wanted.
 * The size of the archive therefore hardly matters.
 */

export interface ZipEntry {
	/** Path that is safe to use: no drive letter, no leading slash, no "..". */
	path: string;
	/** True when the stored path had to be changed to make it safe. */
	cleaned: boolean;
	folder: boolean;
	bytes: number;
	packed: number;
	modified: Date | null;
	encrypted: boolean;
	method: number;
	crc: number;
	offset: number;
	/** Second password check byte source: the time stamp when the checksum was not known yet. */
	checkByte: number;
}

export interface ZipListing {
	entries: ZipEntry[];
	/** Some names were stored without saying in which character set. */
	oldNames: boolean;
	comment: string;
}

export class ZipError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "ZipError";
	}
}

/** The character set of MS-DOS, which the ZIP format prescribes for names not marked as UTF-8. */
const CP437 = "ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢£¥₧ƒáíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■\u00A0";

export const NAME_SETS: [string, string][] = [
	["cp437", "Western (DOS)"],
	["windows-1252", "Western (Windows)"],
	["shift_jis", "Japanese (Shift JIS)"],
	["gbk", "Chinese, simplified (GBK)"],
	["big5", "Chinese, traditional (Big5)"],
	["euc-kr", "Korean (EUC-KR)"],
	["ibm866", "Russian (DOS)"],
	["windows-1251", "Russian (Windows)"],
	["windows-1256", "Arabic (Windows)"],
];

function decodeName(bytes: Uint8Array, set: string): string {
	if (set !== "cp437") return new TextDecoder(set).decode(bytes);
	return Array.from(bytes, (byte) => (byte < 128 ? String.fromCharCode(byte) : CP437[byte - 128])).join("");
}

function readUtf8(bytes: Uint8Array): string | null {
	try {
		return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
	} catch {
		return null;
	}
}

/** Drops what could lead out of the target folder. Backslashes count as separators, as Windows programs write them. */
export function safePath(stored: string): { path: string; cleaned: boolean } {
	const plain = stored.replace(/\\/g, "/");
	const parts = plain.split("/").filter((part) => part !== "" && part !== "." && part !== "..");
	if (/^[A-Za-z]:$/.test(parts[0] ?? "")) parts.shift();
	// biome-ignore lint/suspicious/noControlCharactersInRegex: control characters are what must go
	const path = parts.map((part) => part.replace(/[\u0000-\u001f\u007f]/g, "_")).join("/") || "unnamed";
	return { path, cleaned: path !== plain.replace(/\/+$/, "") };
}

const bytesAt = async (blob: Blob, start: number, end: number) => new Uint8Array(await blob.slice(start, end).arrayBuffer());
const viewOf = (bytes: Uint8Array) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

function dosTime(date: number, time: number): Date | null {
	const [year, month, day] = [(date >> 9) + 1980, (date >> 5) & 15, date & 31];
	if (!month || !day) return null;
	return new Date(year, month - 1, day, time >> 11, (time >> 5) & 63, (time & 31) * 2);
}

const NOT_ZIP = "This is not a ZIP archive, or its end is missing. If it came from the internet, download it again.";

export async function readZip(blob: Blob, nameSet = "cp437"): Promise<ZipListing> {
	if (blob.size === 0) throw new ZipError("This file is empty (0 bytes).");
	const tailStart = Math.max(0, blob.size - 65_557);
	const tail = await bytesAt(blob, tailStart, blob.size);
	const view = viewOf(tail);
	let end = -1;
	for (let at = tail.length - 22; at >= 0; at--) {
		if (view.getUint32(at, true) === 0x06054b50 && at + 22 + view.getUint16(at + 20, true) <= tail.length) {
			end = at;
			break;
		}
	}
	if (end < 0) {
		const head = await bytesAt(blob, 0, 8);
		const start = Array.from(head, (byte) => String.fromCharCode(byte)).join("");
		if (start.startsWith("Rar!")) throw new ZipError("This is a RAR archive, not a ZIP. Open it with 7-Zip, WinRAR or The Unarchiver.");
		if (start.startsWith("7z\u00BC")) throw new ZipError("This is a 7z archive, not a ZIP. Open it with 7-Zip or The Unarchiver.");
		if (start.startsWith("PK\u0003\u0004")) throw new ZipError("The end of this ZIP is missing, so the download or copy was cut off. Get the file again.");
		throw new ZipError(NOT_ZIP);
	}
	let count = view.getUint16(end + 10, true);
	let size = view.getUint32(end + 12, true);
	let start = view.getUint32(end + 16, true);
	let directoryEnd = tailStart + end;
	const comment = new TextDecoder().decode(tail.subarray(end + 22, end + 22 + view.getUint16(end + 20, true)));
	if (view.getUint16(end + 4, true) !== 0 && view.getUint16(end + 4, true) !== 0xffff) throw new ZipError("This is one part of a ZIP that was split into several files. Join the parts with the program that made them first.");
	if (end >= 20 && view.getUint32(end - 20, true) === 0x07064b50) {
		const place = Number(view.getBigUint64(end - 12, true));
		const large = viewOf(await bytesAt(blob, place, place + 56));
		if (large.byteLength === 56 && large.getUint32(0, true) === 0x06064b50) {
			count = Number(large.getBigUint64(32, true));
			size = Number(large.getBigUint64(40, true));
			start = Number(large.getBigUint64(48, true));
			directoryEnd = place;
		}
	}
	// A self-extracting archive has a program in front, which moves everything by its length.
	const shift = directoryEnd - size - start;
	if (shift < 0) throw new ZipError(NOT_ZIP);
	const directory = await bytesAt(blob, start + shift, directoryEnd);
	const list = viewOf(directory);
	const entries: ZipEntry[] = [];
	let oldNames = false;
	for (let at = 0, n = 0; n < count && at + 46 <= directory.length; n++) {
		if (list.getUint32(at, true) !== 0x02014b50) throw new ZipError("The table of contents of this ZIP is damaged.");
		const flags = list.getUint16(at + 8, true);
		const time = list.getUint16(at + 12, true);
		const crc = list.getUint32(at + 16, true);
		let packed = list.getUint32(at + 20, true);
		let bytes = list.getUint32(at + 24, true);
		const [nameLength, extraLength, noteLength] = [28, 30, 32].map((place) => list.getUint16(at + place, true));
		let offset = list.getUint32(at + 42, true);
		const rawName = directory.subarray(at + 46, at + 46 + nameLength);
		const extraStart = at + 46 + nameLength;
		let unicode = "";
		for (let e = extraStart; e + 4 <= extraStart + extraLength; ) {
			const id = list.getUint16(e, true);
			const length = list.getUint16(e + 2, true);
			let place = e + 4;
			if (id === 1) {
				if (bytes === 0xffffffff) {
					bytes = Number(list.getBigUint64(place, true));
					place += 8;
				}
				if (packed === 0xffffffff) {
					packed = Number(list.getBigUint64(place, true));
					place += 8;
				}
				if (offset === 0xffffffff) offset = Number(list.getBigUint64(place, true));
			} else if (id === 0x7075 && length > 5) unicode = readUtf8(directory.subarray(place + 5, place + length)) ?? "";
			e += 4 + length;
		}
		let name = unicode;
		if (!name) {
			const utf8 = readUtf8(rawName);
			if (utf8 !== null) name = utf8;
			else {
				oldNames = true;
				name = decodeName(rawName, nameSet);
			}
		}
		entries.push({
			...safePath(name),
			folder: /[\\/]$/.test(name),
			bytes,
			packed,
			modified: dosTime(list.getUint16(at + 14, true), time),
			encrypted: (flags & 1) === 1,
			method: list.getUint16(at + 10, true),
			crc,
			offset: offset + shift,
			checkByte: flags & 8 ? time >> 8 : crc >>> 24,
		});
		at += 46 + nameLength + extraLength + noteLength;
	}
	return { entries, oldNames, comment };
}

/* ---------- Reading one entry ---------- */

const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
	let value = n;
	for (let bit = 0; bit < 8; bit++) value = value & 1 ? (value >>> 1) ^ 0xedb88320 : value >>> 1;
	return value;
});

export function crc32(bytes: Uint8Array, start = 0): number {
	let crc = ~start;
	for (let i = 0; i < bytes.length; i++) crc = CRC_TABLE[(crc ^ bytes[i]) & 255] ^ (crc >>> 8);
	return ~crc >>> 0;
}

/** The original ZIP encryption. Weak by today's standards, but still what most programs use for ZIP. */
function classicCipher(password: string) {
	const keys = [0x12345678, 0x23456789, 0x34567890];
	const update = (byte: number) => {
		keys[0] = CRC_TABLE[(keys[0] ^ byte) & 255] ^ (keys[0] >>> 8);
		keys[1] = (Math.imul(keys[1] + (keys[0] & 255), 134775813) + 1) | 0;
		keys[2] = CRC_TABLE[(keys[2] ^ (keys[1] >>> 24)) & 255] ^ (keys[2] >>> 8);
	};
	for (const byte of new TextEncoder().encode(password)) update(byte);
	return (chunk: Uint8Array) => {
		const plain = new Uint8Array(chunk.length);
		for (let i = 0; i < chunk.length; i++) {
			const mix = (keys[2] | 2) & 0xffff;
			plain[i] = chunk[i] ^ ((Math.imul(mix, mix ^ 1) >>> 8) & 255);
			update(plain[i]);
		}
		return plain;
	};
}

const METHODS: Record<number, string> = { 9: "Deflate64", 12: "bzip2", 14: "LZMA", 93: "Zstandard", 95: "XZ", 98: "PPMd" };

/** Why an entry cannot be opened here, or an empty string. */
export function entryProblem(entry: ZipEntry): string {
	if (entry.method === 99) return `"${entry.path}" is protected with AES encryption, which this page cannot open. Use 7-Zip on Windows or Keka on a Mac.`;
	if (entry.method !== 0 && entry.method !== 8) return `"${entry.path}" is packed with ${METHODS[entry.method] ?? `method ${entry.method}`}, which this page cannot open. Use 7-Zip.`;
	return "";
}

/** The unpacked content. The stream fails when the content does not match the checksum in the archive. */
export async function openEntry(blob: Blob, entry: ZipEntry, password = ""): Promise<ReadableStream<Uint8Array<ArrayBuffer>>> {
	const problem = entryProblem(entry);
	if (problem) throw new ZipError(problem);
	const damaged = () => new ZipError(entry.encrypted ? `"${entry.path}" could not be unpacked. The password may be wrong, or the archive is damaged.` : `"${entry.path}" is damaged in this archive: its content does not match the stored checksum.`);
	const header = await bytesAt(blob, entry.offset, entry.offset + 30);
	if (header.length < 30 || viewOf(header).getUint32(0, true) !== 0x04034b50) throw damaged();
	let start = entry.offset + 30 + viewOf(header).getUint16(26, true) + viewOf(header).getUint16(28, true);
	const end = start + entry.packed;
	if (end > blob.size) throw damaged();
	let decipher: ((chunk: Uint8Array) => Uint8Array) | null = null;
	if (entry.encrypted) {
		if (!password) throw new ZipError("This archive is protected. Type its password first.");
		decipher = classicCipher(password);
		const check = decipher(await bytesAt(blob, start, start + 12));
		if (check[11] !== entry.checkByte) throw new ZipError("That password does not open this archive. Check capital letters and try again.");
		start += 12;
	}
	let source = blob.slice(start, end).stream() as ReadableStream<Uint8Array<ArrayBuffer>>;
	if (decipher) {
		const open = decipher;
		source = source.pipeThrough(new TransformStream({ transform: (chunk, out) => out.enqueue(open(chunk) as Uint8Array<ArrayBuffer>) }));
	}
	let unpacked = source;
	if (entry.method === 8) {
		if (typeof DecompressionStream === "undefined") {
			const { inflateSync } = await import("fflate");
			const data = new Uint8Array(await new Response(source).arrayBuffer());
			try {
				unpacked = new Blob([inflateSync(data) as Uint8Array<ArrayBuffer>]).stream() as ReadableStream<Uint8Array<ArrayBuffer>>;
			} catch {
				throw damaged();
			}
		} else unpacked = source.pipeThrough(new DecompressionStream("deflate-raw"));
	}
	const reader = unpacked.getReader();
	let crc = 0;
	let total = 0;
	return new ReadableStream({
		async pull(controller) {
			try {
				const { done, value } = await reader.read();
				if (done) {
					if (crc !== entry.crc || total !== entry.bytes) throw damaged();
					controller.close();
					return;
				}
				total += value.length;
				// More than the archive promised is how archive bombs fill a disk.
				if (total > entry.bytes) throw damaged();
				crc = crc32(value, crc);
				controller.enqueue(value);
			} catch (error) {
				reader.cancel().catch(() => {});
				controller.error(error instanceof ZipError ? error : damaged());
			}
		},
		cancel: (reason) => reader.cancel(reason),
	});
}

export async function extractBlob(blob: Blob, entry: ZipEntry, password = ""): Promise<Blob> {
	const content = (await openEntry(blob, entry, password)).getReader();
	// Browsers replace the error of a stream with one of their own, so the real one is kept here.
	let problem: unknown = null;
	const watched = new ReadableStream<Uint8Array<ArrayBuffer>>({
		async pull(controller) {
			try {
				const { done, value } = await content.read();
				if (done) controller.close();
				else controller.enqueue(value);
			} catch (error) {
				problem = error;
				controller.error(error);
			}
		},
		cancel: (reason) => content.cancel(reason),
	});
	try {
		return await new Response(watched).blob();
	} catch (error) {
		throw problem ?? error;
	}
}
