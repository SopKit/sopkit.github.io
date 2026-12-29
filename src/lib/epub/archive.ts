/**
 * Read-only access to the files inside an EPUB. The archive is untrusted input:
 * sizes are counted while unpacking (declared sizes can lie), paths cannot leave
 * the archive, and nothing is ever written to disk.
 */
import type JSZipType from "jszip";

export type EpubErrorCode = "not-epub" | "drm" | "damaged" | "too-large" | "unsupported-text" | "empty";

export class EpubError extends Error {
	constructor(
		readonly code: EpubErrorCode,
		message: string,
	) {
		super(message);
		this.name = "EpubError";
	}
}

export const LIMITS = {
	/** Size of the EPUB file itself. */
	fileBytes: 300_000_000,
	entries: 20_000,
	/** One XHTML, OPF, NCX or CSS file after unpacking. */
	textBytes: 30_000_000,
	/** One image after unpacking. */
	imageBytes: 80_000_000,
	/** Everything unpacked from one book. */
	totalBytes: 800_000_000,
};

/** Resolves a link inside the archive. Returns null for web addresses and paths that climb out. */
export function resolvePath(fromFile: string, href: string): string | null {
	let target = href.trim().replace(/[?#].*$/, "");
	if (!target) return fromFile;
	if (/^[a-z][a-z0-9+.-]*:/i.test(target) || /^[\\/]{2}/.test(target)) return null;
	try {
		target = decodeURIComponent(target);
	} catch {
		// Keep names that contain a stray percent sign.
	}
	target = target.replace(/\\/g, "/");
	const parts = target.startsWith("/") ? [] : fromFile.split("/").slice(0, -1);
	for (const part of target.split("/")) {
		if (part === "" || part === ".") continue;
		if (part === "..") {
			if (parts.length === 0) return null;
			parts.pop();
		} else parts.push(part);
	}
	return parts.join("/");
}

export function fragmentOf(href: string): string {
	const at = href.indexOf("#");
	if (at < 0) return "";
	const raw = href.slice(at + 1);
	try {
		return decodeURIComponent(raw);
	} catch {
		return raw;
	}
}

interface StreamLike {
	on(event: string, handler: (value?: unknown) => void): StreamLike;
	resume(): StreamLike;
	pause(): StreamLike;
}

export class EpubArchive {
	private readonly files = new Map<string, JSZipType.JSZipObject>();
	private readonly lowerCase = new Map<string, string>();
	private unpacked = 0;
	/** Files already counted, so that converting the same book again does not reach the limit. */
	private readonly counted = new Set<string>();

	private constructor(zip: JSZipType) {
		zip.forEach((path, entry) => {
			if (entry.dir) return;
			const clean = resolvePath("", path.replace(/%/g, "%25"));
			if (!clean || this.files.has(clean)) return;
			this.files.set(clean, entry);
			this.lowerCase.set(clean.toLowerCase(), clean);
		});
	}

	static async open(bytes: Uint8Array): Promise<EpubArchive> {
		if (bytes.length === 0) throw new EpubError("not-epub", "This file is empty.");
		if (bytes.length > LIMITS.fileBytes) {
			throw new EpubError("too-large", `This file is ${Math.round(bytes.length / 1e6)} MB. The limit here is ${LIMITS.fileBytes / 1e6} MB, because the whole book has to fit in the browser's memory.`);
		}
		if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
			throw new EpubError("not-epub", describeForeignFile(bytes));
		}
		const { default: JSZip } = await import("jszip");
		let zip: JSZipType;
		try {
			zip = await JSZip.loadAsync(bytes);
		} catch {
			throw new EpubError("damaged", "This EPUB is damaged: its ZIP container cannot be opened. Download or copy the book again.");
		}
		if (Object.keys(zip.files).length > LIMITS.entries) {
			throw new EpubError("too-large", `This file holds more than ${LIMITS.entries.toLocaleString("en-US")} entries, so it was not opened.`);
		}
		return new EpubArchive(zip);
	}

	paths(): string[] {
		return [...this.files.keys()];
	}

	/** The stored spelling of a path, ignoring upper and lower case if needed. */
	find(path: string | null): string | null {
		if (path === null) return null;
		if (this.files.has(path)) return path;
		return this.lowerCase.get(path.toLowerCase()) ?? null;
	}

	async read(path: string, limit: number): Promise<Uint8Array | null> {
		const found = this.find(path);
		const entry = found ? this.files.get(found) : undefined;
		if (!entry) return null;
		const again = this.counted.has(found);
		return new Promise((resolve, reject) => {
			const chunks: Uint8Array[] = [];
			let size = 0;
			let stopped = false;
			const stream = (entry as unknown as { internalStream(type: string): StreamLike }).internalStream("uint8array");
			stream
				.on("data", (chunk) => {
					if (stopped) return;
					const data = chunk as Uint8Array;
					size += data.length;
					if (!again) this.unpacked += data.length;
					if (size > limit || this.unpacked > LIMITS.totalBytes) {
						stopped = true;
						stream.pause();
						chunks.length = 0;
						reject(new EpubError("too-large", `"${found}" unpacks to far more data than a book should hold, so the conversion was stopped.`));
						return;
					}
					chunks.push(data);
				})
				.on("error", () => {
					if (!stopped) reject(new EpubError("damaged", `"${found}" inside this EPUB is damaged and cannot be unpacked.`));
				})
				.on("end", () => {
					if (stopped) return;
					this.counted.add(found);
					const out = new Uint8Array(size);
					let at = 0;
					for (const chunk of chunks) {
						out.set(chunk, at);
						at += chunk.length;
					}
					resolve(out);
				})
				.resume();
		});
	}
}

function describeForeignFile(bytes: Uint8Array): string {
	const text = (start: number, length: number) => String.fromCharCode(...bytes.subarray(start, start + length));
	if (text(0, 5) === "%PDF-") return "This file is already a PDF.";
	if (text(60, 8) === "BOOKMOBI" || text(0, 4) === "TPZ0" || text(0, 8).includes("DRMION")) {
		return "This is a Kindle file (MOBI, AZW or KFX), not an EPUB.";
	}
	return "This is not an EPUB. An EPUB is a ZIP package, and this file is not one.";
}
