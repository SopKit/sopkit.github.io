/**
 * Takes in a file of up to 1.5 GB without holding it in memory. Everything above `IN_MEMORY` goes to the
 * browser's private disk space (origin private file system) while it arrives. A plain link would need no
 * memory either, but an error would then show as raw JSON, and there would be no progress to show.
 */
import { ServerProblem } from "./problem";

/** Up to this size a file stays in memory, which every phone can do. */
export const IN_MEMORY = 64 * 1024 * 1024;
const PIECE = 4 * 1024 * 1024;
const FOLDER = "server-downloads";
/** Another tab may still be using a younger one. */
const LEFTOVER_MS = 60 * 60 * 1000;

export function fileSize(bytes: number): string {
	if (bytes < 1024) return `${bytes} bytes`;
	if (bytes < 1024 ** 2) return `${Math.round(bytes / 1024)} KB`;
	if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(bytes < 10 * 1024 ** 2 ? 1 : 0)} MB`;
	return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}

interface Collected {
	file: Blob;
	discard: () => void;
}

interface Spool {
	write: (piece: Uint8Array<ArrayBuffer>) => Promise<void>;
	finish: () => Promise<Blob>;
	discard: () => void;
}

/** A new file on disk, or null where the browser cannot do that or has no room for it. */
async function openSpool(total: number | null): Promise<Spool | null> {
	try {
		const { quota = 0, usage = 0 } = await navigator.storage.estimate();
		if (total && quota - usage < total) return null;
		const folder = await (await navigator.storage.getDirectory()).getDirectoryHandle(FOLDER, { create: true });
		const name = crypto.randomUUID();
		const handle = await folder.getFileHandle(name, { create: true });
		const remove = () => void folder.removeEntry(name).catch(() => {});
		try {
			const writer = await handle.createWritable();
			return {
				write: (piece) => writer.write(piece),
				finish: async () => {
					await writer.close();
					return handle.getFile();
				},
				discard: () => void writer.abort().catch(() => {}).then(remove),
			};
		} catch {
			remove();
			return null;
		}
	} catch {
		return null;
	}
}

/** Removes files that a closed tab left behind. */
export async function clearLeftovers(): Promise<void> {
	try {
		const folder = await (await navigator.storage.getDirectory()).getDirectoryHandle(FOLDER);
		// The TypeScript library of this project does not know that a folder can be listed.
		const files = (folder as unknown as { values(): AsyncIterable<FileSystemFileHandle> }).values();
		for await (const handle of files) {
			if (Date.now() - (await handle.getFile()).lastModified > LEFTOVER_MS) await folder.removeEntry(handle.name);
		}
	} catch {
		// No such folder, or no such storage in this browser.
	}
}

/** Joins small pieces, so that the disk is written to in few steps. */
function joiner(write: (piece: Uint8Array<ArrayBuffer>) => Promise<void>) {
	const buffer = new Uint8Array(PIECE);
	let filled = 0;
	const flush = async () => {
		if (filled) await write(buffer.subarray(0, filled));
		filled = 0;
	};
	const add = async (chunk: Uint8Array) => {
		for (let at = 0; at < chunk.length; ) {
			const part = chunk.subarray(at, at + PIECE - filled);
			buffer.set(part, filled);
			filled += part.length;
			at += part.length;
			if (filled === PIECE) await flush();
		}
	};
	return { add, flush };
}

export async function collect(response: Response, total: number | null, signal: AbortSignal, onProgress: (received: number, total: number | null) => void): Promise<Collected> {
	const type = response.headers.get("content-type") || "application/octet-stream";
	const reader = response.body?.getReader();
	if (!reader) throw new ServerProblem("Our server sent an empty answer. Try again.");
	let kept: Uint8Array<ArrayBuffer>[] = [];
	let received = 0;
	let spool: Spool | null = null;
	let pieces: ReturnType<typeof joiner> | null = null;
	let isDecided = false;
	let step: "network" | "disk" = "network";
	try {
		for (;;) {
			step = "network";
			const { done, value } = await reader.read();
			if (done) break;
			received += value.byteLength;
			step = "disk";
			if (!isDecided && Math.max(received, total ?? 0) > IN_MEMORY) {
				isDecided = true;
				spool = await openSpool(total);
				if (spool) {
					const { write } = spool;
					pieces = joiner((piece) => {
						// A cancelled download must not wait for the disk.
						signal.throwIfAborted();
						return write(piece);
					});
					for (const chunk of kept) await pieces.add(chunk);
					kept = [];
				}
			}
			if (pieces) await pieces.add(value);
			else kept.push(value);
			// More than announced: the answer was packed on the way, and the number is that of the packed size.
			onProgress(received, total && received <= total ? total : null);
		}
		if (total && received < total) throw new TypeError("The answer ended early.");
		step = "disk";
		await pieces?.flush();
		signal.throwIfAborted();
		const file = spool ? (await spool.finish()).slice(0, received, type) : new Blob(kept, { type });
		return { file, discard: spool ? spool.discard : () => {} };
	} catch (error) {
		void reader.cancel().catch(() => {});
		spool?.discard();
		if (signal.aborted) throw error;
		if (step === "disk") throw new ServerProblem(`Your browser could not store the file. It needs ${total ? "about" : "more than"} ${fileSize(Math.max(received, total ?? 0))} of free space. Free some, or choose a smaller size.`);
		throw new ServerProblem(`The connection broke after ${fileSize(received)}${total ? ` of ${fileSize(total)}` : ""}. Nothing was saved. Check your connection and try again.`);
	}
}
