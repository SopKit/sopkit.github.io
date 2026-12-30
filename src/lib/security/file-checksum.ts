/**
 * Checksums of files, read in pieces so a disk image larger than the browser's
 * memory limit works, and comparison with a published checksum in any of the
 * usual layouts. Output lines match `sha256sum`.
 */
import type { DigestOptions, Digests } from "./digest-file";

export const FILE_ALGORITHMS = ["SHA-256", "SHA-512", "SHA-384", "SHA-1", "MD5", "SHA3-256", "SHA3-512"] as const;
export type FileAlgorithm = (typeof FILE_ALGORITHMS)[number];

/** Up to this much is hashed on the page. A worker would take longer to start than the work itself. */
const SMALL = 1024 * 1024;
const MB = 1024 * 1024;

/**
 * How large a file may be to go through the browser's own, faster digest, which takes it only in one
 * piece. While it works there are two copies in memory, so this allows an eighth of what the device has,
 * and half of that on Android, where a page that takes too much is closed. Browsers that do not tell the
 * memory (Safari, Firefox) get a careful value. Larger files go through in small pieces.
 */
export function wholeFileLimit({ deviceMemory, userAgent = "" }: { deviceMemory?: number; userAgent?: string } = navigator as Navigator & { deviceMemory?: number }): number {
	if (!deviceMemory) return 64 * MB;
	return Math.min(deviceMemory * (/Android/i.test(userAgent) ? 32 : 64), 1024) * MB;
}

export interface FileHasher {
	/** All checksums in one pass. One file at a time. */
	digest: (file: Blob, algorithms: readonly FileAlgorithm[], options?: Pick<DigestOptions, "onBytes" | "key">) => Promise<Digests>;
	close: () => void;
}

class NoWorker extends Error {}

/** Hashes in a worker, so the page stays usable. One worker serves a whole list of files; close it at the end. */
export function openFileHasher(signal?: AbortSignal): FileHasher {
	let worker: Worker | undefined;
	let canWork = typeof Worker !== "undefined";
	let refuse: ((reason: unknown) => void) | undefined;
	const close = () => {
		worker?.terminate();
		worker = undefined;
		signal?.removeEventListener("abort", stop);
	};
	const stop = () => {
		close();
		refuse?.(signal?.reason);
	};
	signal?.addEventListener("abort", stop, { once: true });

	const inWorker = (file: Blob, algorithms: readonly FileAlgorithm[], { onBytes, key }: DigestOptions) =>
		new Promise<Digests>((resolve, reject) => {
			refuse = reject;
			try {
				worker ??= new Worker(new URL("./checksum-worker.js", import.meta.url), { type: "module" });
			} catch {
				return reject(new NoWorker());
			}
			worker.onmessage = ({ data }: MessageEvent<{ bytes?: number; digests?: Digests; error?: string }>) => {
				if (data.bytes !== undefined) onBytes?.(data.bytes);
				else if (data.digests) resolve(data.digests);
				else reject(new Error(data.error));
			};
			worker.onerror = () => reject(new NoWorker());
			worker.postMessage({ file, algorithms, key, wholeFileLimit: wholeFileLimit() });
		});

	return {
		async digest(file, algorithms, options = {}) {
			signal?.throwIfAborted();
			if (canWork && file.size > SMALL) {
				let read = 0;
				const onBytes = (count: number) => {
					read += count;
					options.onBytes?.(count);
				};
				try {
					return await inWorker(file, algorithms, { ...options, onBytes });
				} catch (error) {
					if (!(error instanceof NoWorker)) throw error;
					canWork = false;
					worker?.terminate();
					options.onBytes?.(-read);
				}
			}
			const { digestFile } = await import("./digest-file");
			// Without a worker the browser's digest would freeze the page for as long as a large file takes.
			return digestFile(file, algorithms, { ...options, signal, wholeFileLimit: file.size > SMALL ? 0 : SMALL });
		},
		close,
	};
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
	const hasher = openFileHasher(signal);
	try {
		for (const file of files) {
			signal?.throwIfAborted();
			const target = publishedFor(file.name, published);
			// A published checksum says by its length how it was made. SHA-3 has the same lengths, so there the choice decides.
			const sameLength = target && algorithm.startsWith("SHA3") && target.hash.length === (algorithm === "SHA3-256" ? 64 : 128);
			const chosen = sameLength ? algorithm : (target?.algorithm ?? algorithm);
			used.add(chosen);
			let digest: string;
			try {
				const digests = await hasher.digest(file, [chosen], {
					onBytes: (count) => {
						read += count;
						onProgress?.(totalBytes ? (read / totalBytes) * 100 : 100, `Reading ${file.name}`);
					},
				});
				digest = digests[chosen] ?? "";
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
	} finally {
		hasher.close();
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
