/**
 * Checksums of one file. It is read once, however many checksums are wanted.
 * Runs in checksum-worker.js, or on the page itself for small data and where a
 * worker cannot start.
 */
import { md5, sha1 } from "@noble/hashes/legacy.js";
import { sha256, sha384, sha512 } from "@noble/hashes/sha2.js";
import { sha3_256, sha3_512 } from "@noble/hashes/sha3.js";
import type { FileAlgorithm } from "./file-checksum";
import { openSums, type SumsModule } from "./sums-module";

export type Digests = Partial<Record<FileAlgorithm, string>>;

export interface RunningHash {
	update(data: Uint8Array): unknown;
	digest(): Uint8Array;
}

export interface DigestOptions {
	signal?: AbortSignal;
	/** Called with the number of bytes read since the last call. Negative when a file is started again. */
	onBytes?: (count: number) => void;
	/**
	 * Files up to this size may be held in memory for the browser's own functions.
	 * Those are the fastest in most browsers, but take a file only in one piece.
	 */
	wholeFileLimit?: number;
	/** With a key every result is an HMAC. */
	key?: Uint8Array<ArrayBuffer>;
}

const SCRIPT = { "SHA-256": sha256, "SHA-512": sha512, "SHA-384": sha384, "SHA-1": sha1, MD5: md5, "SHA3-256": sha3_256, "SHA3-512": sha3_512 };

const PIECE = 4 * 1024 * 1024;

const hex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

function withKey(start: () => RunningHash, block: number, key: Uint8Array): RunningHash {
	let short = key;
	if (key.length > block) {
		const hash = start();
		hash.update(key);
		short = hash.digest();
	}
	const padded = (value: number) => Uint8Array.from({ length: block }, (_, i) => (short[i] ?? 0) ^ value);
	const inner = start();
	inner.update(padded(0x36));
	return {
		update: (data) => inner.update(data),
		digest() {
			const outer = start();
			outer.update(padded(0x5c));
			outer.update(inner.digest());
			return outer.digest();
		},
	};
}

function startHash(algorithm: FileAlgorithm, sums: SumsModule | null, key?: Uint8Array): RunningHash {
	const start = () => sums?.start(algorithm) ?? SCRIPT[algorithm].create();
	return key ? withKey(start, SCRIPT[algorithm].blockLen, key) : start();
}

async function browserHash(algorithm: FileAlgorithm, data: Uint8Array<ArrayBuffer>, key?: Uint8Array<ArrayBuffer>): Promise<string> {
	if (!key) return hex(new Uint8Array(await crypto.subtle.digest(algorithm, data)));
	const secret = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: algorithm }, false, ["sign"]);
	return hex(new Uint8Array(await crypto.subtle.sign("HMAC", secret, data)));
}

const faster = new Map<FileAlgorithm, boolean>();

/**
 * Whether the browser's own digest is worth the memory for the whole file. It is not always the fastest:
 * Chrome 142 managed 75 MB a second, half as much as JavaScript, and Chrome 159 seven hundred. So both get
 * the same two megabytes, after two others to warm up, and the answer is kept for the next file.
 * The running hash has seen all of `first` afterwards.
 */
async function browserIsFaster(algorithm: FileAlgorithm, running: RunningHash, first: Uint8Array<ArrayBuffer>): Promise<boolean> {
	const half = first.length >> 1;
	running.update(first.subarray(0, half));
	const start = performance.now();
	running.update(first.subarray(half));
	const middle = performance.now();
	await crypto.subtle.digest(algorithm, first.subarray(half));
	const isFaster = (performance.now() - middle) * 2 < middle - start;
	faster.set(algorithm, isFaster);
	return isFaster;
}

/** The rest of a file in pieces. The next one is read while the last one is hashed. */
async function* readPieces(file: Blob, start: number, step: number): AsyncGenerator<Uint8Array<ArrayBuffer>> {
	const read = (at: number) => {
		if (at >= file.size) return null;
		const piece = file.slice(at, at + step).arrayBuffer();
		// The error is thrown where the piece is awaited, or not at all when nobody wants it any more.
		piece.catch(() => {});
		return piece;
	};
	for (let at = start, next = read(at); next; ) {
		const piece = new Uint8Array(await next);
		at += step;
		next = read(at);
		yield piece;
	}
}

async function digestOnce(file: Blob, algorithms: readonly FileAlgorithm[], { signal, onBytes, wholeFileLimit = 0, key }: DigestOptions, canUseModule: boolean): Promise<Digests> {
	const digests: Digests = {};
	const first = new Uint8Array(await file.slice(0, PIECE).arrayBuffer());
	const isOnePiece = file.size <= PIECE;
	const mayHold = wholeFileLimit > 0 && file.size <= wholeFileLimit;
	const sums = canUseModule && !isOnePiece && algorithms.some((algorithm) => algorithm !== "MD5" && algorithm !== "SHA-1") ? await openSums() : null;

	/** Left to the browser, which needs the whole file. */
	const byBrowser: FileAlgorithm[] = [];
	const running = new Map<FileAlgorithm, RunningHash>();
	for (const algorithm of algorithms) {
		const canBrowser = mayHold && algorithm.startsWith("SHA-") && Boolean(globalThis.crypto?.subtle);
		if (canBrowser && (isOnePiece || faster.get(algorithm))) {
			byBrowser.push(algorithm);
			continue;
		}
		const hash = startHash(algorithm, sums, key);
		running.set(algorithm, hash);
		if (!canBrowser || faster.has(algorithm)) hash.update(first);
		else if (await browserIsFaster(algorithm, hash, first)) byBrowser.push(algorithm);
	}
	let whole = isOnePiece ? first : null;
	if (!isOnePiece && byBrowser.length > 0) {
		whole = new Uint8Array(file.size);
		whole.set(first);
		for (const algorithm of byBrowser) running.delete(algorithm);
	}
	onBytes?.(first.length);
	let at = first.length;
	for await (const piece of readPieces(file, at, whole ? 4 * PIECE : PIECE)) {
		signal?.throwIfAborted();
		whole?.set(piece, at);
		for (const hash of running.values()) hash.update(piece);
		at += piece.length;
		onBytes?.(piece.length);
	}
	if (at !== file.size) throw new Error("The file changed while it was read.");

	for (const [algorithm, hash] of running) digests[algorithm] = hex(hash.digest());
	if (!whole) return digests;
	// One after the other, because the browser makes a copy of the data for each.
	for (const algorithm of byBrowser) {
		signal?.throwIfAborted();
		digests[algorithm] = await browserHash(algorithm, whole, key);
	}
	return digests;
}

export async function digestFile(file: Blob, algorithms: readonly FileAlgorithm[], options: DigestOptions = {}): Promise<Digests> {
	const { signal, onBytes, wholeFileLimit = 0 } = options;
	let failure: unknown;
	// The memory may be refused, and the module may stop. The last way needs neither.
	for (const [limit, canUseModule] of [[wholeFileLimit, true], [0, true], [0, false]] as const) {
		let read = 0;
		const counting = (count: number) => {
			read += count;
			onBytes?.(count);
		};
		try {
			return await digestOnce(file, algorithms, { ...options, wholeFileLimit: limit, onBytes: counting }, canUseModule);
		} catch (error) {
			if (signal?.aborted) throw error;
			failure = error;
			onBytes?.(-read);
		}
	}
	throw failure;
}
