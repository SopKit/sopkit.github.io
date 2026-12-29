/**
 * Checksums of files, read in pieces so a disk image larger than the browser's
 * memory limit works, and comparison with a published checksum in any of the
 * usual layouts. Output lines match `sha256sum`.
 */

export const FILE_ALGORITHMS = ["SHA-256", "SHA-512", "SHA-384", "SHA-1", "MD5", "SHA3-256", "SHA3-512"] as const;
export type FileAlgorithm = (typeof FILE_ALGORITHMS)[number];

/** Up to this size the browser's own, faster digest gets the file in one piece. */
const WHOLE_FILE_LIMIT = 64 * 1024 * 1024;
const PIECE = 4 * 1024 * 1024;

interface RunningHash {
	update(data: Uint8Array): unknown;
	digest(): Uint8Array;
}

async function runningHash(algorithm: FileAlgorithm): Promise<RunningHash> {
	if (algorithm === "MD5" || algorithm === "SHA-1") {
		const { md5, sha1 } = await import("@noble/hashes/legacy.js");
		return (algorithm === "MD5" ? md5 : sha1).create();
	}
	if (algorithm.startsWith("SHA3")) {
		const { sha3_256, sha3_512 } = await import("@noble/hashes/sha3.js");
		return (algorithm === "SHA3-256" ? sha3_256 : sha3_512).create();
	}
	const { sha256, sha384, sha512 } = await import("@noble/hashes/sha2.js");
	return (algorithm === "SHA-256" ? sha256 : algorithm === "SHA-384" ? sha384 : sha512).create();
}

const hex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

export interface HashProgress {
	signal?: AbortSignal;
	/** Called with the number of bytes read since the last call. */
	onBytes?: (count: number) => void;
	/** Lets tests use the piece-by-piece path for small data. */
	wholeFileLimit?: number;
}

export async function hashFile(file: Blob, algorithm: FileAlgorithm, options: HashProgress = {}): Promise<string> {
	const { signal, onBytes, wholeFileLimit = WHOLE_FILE_LIMIT } = options;
	if (file.size <= wholeFileLimit && algorithm.startsWith("SHA-")) {
		const digest = await crypto.subtle.digest(algorithm, await file.arrayBuffer());
		onBytes?.(file.size);
		return hex(new Uint8Array(digest));
	}
	const running = await runningHash(algorithm);
	for (let at = 0; at < file.size; at += PIECE) {
		signal?.throwIfAborted();
		const piece = new Uint8Array(await file.slice(at, at + PIECE).arrayBuffer());
		running.update(piece);
		onBytes?.(piece.length);
	}
	return hex(running.digest());
}

export interface PublishedChecksum {
	hash: string;
	/** File name next to the checksum, when the line has one. */
	name?: string;
	algorithm?: FileAlgorithm;
}

const BY_LENGTH: Record<number, FileAlgorithm> = { 32: "MD5", 40: "SHA-1", 64: "SHA-256", 96: "SHA-384", 128: "SHA-512" };

function named(label: string): FileAlgorithm | undefined {
	const plain = label.toUpperCase().replace(/[^A-Z0-9]/g, "");
	return FILE_ALGORITHMS.find((algorithm) => algorithm.replace("-", "").replace("-", "") === plain);
}

/**
 * Finds checksums in pasted text: a bare one, "hash  name" lines of sha256sum,
 * "SHA256 (name) = hash" of BSD and macOS, "sha256:hash" and PowerShell tables.
 */
export function readPublished(text: string): PublishedChecksum[] {
	const found: PublishedChecksum[] = [];
	for (const line of text.split(/\r?\n/)) {
		const match = /(?:^|[^0-9a-z])((?:[0-9a-f]{32}|[0-9a-f]{40}|[0-9a-f]{64}|[0-9a-f]{96}|[0-9a-f]{128}))(?![0-9a-z])/i.exec(line);
		if (!match) continue;
		const hash = match[1].toLowerCase();
		const start = match.index + match[0].length - match[1].length;
		const before = line.slice(0, start);
		const after = line.slice(start + hash.length);
		const bsd = /([a-z0-9-]+)\s*\((.+)\)\s*=\s*$/i.exec(before);
		const label = bsd?.[1] ?? /([a-z0-9-]+)\s*[:=]?\s*$/i.exec(before)?.[1] ?? "";
		const listed = /^ [ *](.+)$/.exec(after)?.[1].trim();
		found.push({
			hash,
			name: bsd?.[2] ?? listed,
			algorithm: named(label) ?? BY_LENGTH[hash.length],
		});
	}
	return found;
}

const lastPart = (path: string) => path.replace(/^.*[\\/]/, "");

/** The published entry that belongs to a file: by name when the list has names, else the only one. */
export function publishedFor(fileName: string, published: readonly PublishedChecksum[]): PublishedChecksum | undefined {
	const byName = published.find((entry) => entry.name && lastPart(entry.name) === fileName);
	return byName ?? (published.length === 1 ? published[0] : undefined);
}

interface ReportInput {
	files: readonly File[];
	algorithm: FileAlgorithm;
	expected?: string;
}

interface ReportContext {
	signal?: AbortSignal;
	onProgress?: (percent: number, label?: string) => void;
}

export interface ReportItem {
	name: string;
	text: string;
	blob?: Blob;
}

export async function checksumReport({ files, algorithm, expected = "" }: ReportInput, { signal, onProgress }: ReportContext = {}): Promise<ReportItem[]> {
	if (!files?.length) throw new Error("Choose a file first.");
	const published = readPublished(expected);
	if (expected.trim() && published.length === 0) {
		throw new Error(
			"The published checksum is not complete. It has 32 (MD5), 40 (SHA-1), 64 (SHA-256), 96 (SHA-384) or 128 (SHA-512) characters from 0 to 9 and a to f.",
		);
	}
	const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
	let read = 0;
	const lines: string[] = [];
	const verdicts: string[] = [];
	const used = new Set<FileAlgorithm>();
	for (const file of files) {
		signal?.throwIfAborted();
		const target = publishedFor(file.name, published);
		// A published checksum says by its length how it was made. SHA-3 has the same lengths, so there the choice decides.
		const sameLength = target && algorithm.startsWith("SHA3") && target.hash.length === (algorithm === "SHA3-256" ? 64 : 128);
		const chosen = sameLength ? algorithm : (target?.algorithm ?? algorithm);
		used.add(chosen);
		let digest: string;
		try {
			digest = await hashFile(file, chosen, {
				signal,
				onBytes: (count) => {
					read += count;
					onProgress?.(totalBytes ? (read / totalBytes) * 100 : 100, `Reading ${file.name}`);
				},
			});
		} catch (error) {
			if (signal?.aborted) throw error;
			throw new Error(`Could not read ${file.name}. If it was moved, changed or is on a disconnected drive, choose it again.`);
		}
		lines.push(`${digest}  ${file.name}`);
		if (published.length === 0) continue;
		if (!target) verdicts.push(`NOT CHECKED  ${file.name}: the pasted list has no line for this file.`);
		else if (target.hash === digest) verdicts.push(`MATCH  ${file.name}: the ${chosen} checksum is the published one.`);
		else verdicts.push(`NO MATCH  ${file.name}: this file does not have the published ${chosen} checksum. Download it again, and do not open it if it still differs.`);
	}
	const kind = used.size === 1 ? [...used][0] : "";
	const text = lines.join("\n");
	return [
		...(verdicts.length > 0 ? [{ name: "Comparison with the published checksum", text: verdicts.join("\n") }] : []),
		{
			name: kind ? `${kind.replace("-", "")}SUMS.txt` : "checksums.txt",
			text,
			blob: new Blob([`${text}\n`], { type: "text/plain" }),
		},
	];
}
