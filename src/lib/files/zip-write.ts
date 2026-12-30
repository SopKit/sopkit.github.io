/**
 * Packs files into a ZIP without holding all of them in memory at once. The work is
 * done in workers, several files at a time.
 */
import type { PackEvents, PackJob, PackResult } from "./zip-pack";

export interface PackItem {
	path: string;
	file: Blob;
	/** Milliseconds since 1970. */
	modified?: number;
}

/** Formats that are compressed already. Packing them again costs time and saves next to nothing. */
const PACKED = /\.(jpe?g|png|gif|webp|avif|heic|jxl|mp4|m4v|mov|mkv|webm|mp3|m4a|aac|ogg|opus|flac|zip|7z|rar|gz|bz2|xz|zst|docx|xlsx|pptx|odt|ods|odp|epub|apk|jar|woff2?)$/i;
const LIMIT = 0xffffffff;

const cleanPath = (path: string) =>
	path
		.split("/")
		// biome-ignore lint/suspicious/noControlCharactersInRegex: control characters are not allowed in names
		.map((part) => part.replace(/[\\\u0000-\u001f]/g, "_").trim())
		.filter((part) => part !== "" && part !== "." && part !== "..")
		.join("/") || "file";

/** Gives every file its own path: a second "a/b.txt" becomes "a/b (2).txt". Windows and macOS see "A.txt" and "a.txt" as the same name. */
export function uniquePaths(paths: readonly string[]): string[] {
	const used = new Set<string>();
	return paths.map((raw) => {
		const path = cleanPath(raw);
		const slash = path.lastIndexOf("/");
		const dot = path.lastIndexOf(".");
		const cut = dot > slash + 1 ? dot : path.length;
		let name = path;
		for (let n = 2; used.has(name.toLowerCase()); n++) name = `${path.slice(0, cut)} (${n})${path.slice(cut)}`;
		used.add(name.toLowerCase());
		return name;
	});
}

export type PackLevel = "Normal" | "Store" | "Maximum";

interface Packed {
	crc: number;
	packed: number | null;
	parts: Blob[];
}

/** Starting a worker takes longer than packing this much. */
const SMALL = 256 * 1024;
const MOST_WORKERS = 4;

class NoWorker extends Error {}
class CannotRead extends Error {}
const cancelled = () => new DOMException("Cancelled.", "AbortError");

function runInWorker(worker: Worker, job: PackJob, events: PackEvents, refusals: Set<(reason: unknown) => void>): Promise<PackResult> {
	return new Promise<PackResult>((resolve, reject) => {
		refusals.add(reject);
		const settle = (act: () => void) => {
			refusals.delete(reject);
			act();
		};
		worker.onmessage = ({ data }: MessageEvent<{ bytes?: number; data?: Uint8Array<ArrayBuffer>; result?: PackResult; error?: string; cannotRead?: boolean }>) => {
			if (data.bytes !== undefined) events.onBytes(data.bytes);
			else if (data.data) events.onData(data.data);
			else if (data.result) settle(() => resolve(data.result as PackResult));
			else settle(() => reject(data.cannotRead ? new CannotRead(data.error) : new Error(data.error)));
		};
		worker.onerror = () => settle(() => reject(new NoWorker()));
		worker.postMessage(job);
	});
}

async function runHere(job: PackJob, events: PackEvents): Promise<PackResult> {
	const { packFile } = await import("./zip-pack");
	try {
		return await packFile(job, events);
	} catch (error) {
		throw error instanceof DOMException && error.name !== "AbortError" ? new CannotRead(error.message) : error;
	}
}

/** Runs all jobs, as many at a time as there are workers. Without workers one after the other on the page. */
async function packAll(jobs: readonly (PackJob & { path: string })[], onBytes: (path: string, count: number) => void, signal?: AbortSignal): Promise<Packed[]> {
	const results: Packed[] = [];
	const refusals = new Set<(reason: unknown) => void>();
	const workers = new Set<Worker>();
	const total = jobs.reduce((sum, { file }) => sum + file.size, 0);
	let canWork = typeof Worker !== "undefined" && total > SMALL;
	const stop = () => {
		for (const worker of workers) worker.terminate();
		for (const refuse of refusals) refuse(cancelled());
	};
	if (signal?.aborted) throw cancelled();
	signal?.addEventListener("abort", stop, { once: true });

	const pack = async (index: number, worker?: Worker) => {
		const { path, ...job } = jobs[index];
		const parts: Blob[] = [];
		let read = 0;
		const events: PackEvents = {
			onBytes(count) {
				// A worker is stopped from outside.
				if (!worker && signal?.aborted) throw cancelled();
				read += count;
				onBytes(path, count);
			},
			// A Blob can move to the disk, an array cannot.
			onData: (data) => parts.push(new Blob([data])),
		};
		try {
			results[index] = { ...(await (worker ? runInWorker(worker, job, events, refusals) : runHere(job, events))), parts };
		} catch (error) {
			if (error instanceof NoWorker) onBytes(path, -read);
			throw error instanceof CannotRead ? new Error(`"${path}" could not be read. It may have been moved, changed or deleted after you chose it.`) : error;
		}
	};
	let next = 0;
	const again: number[] = [];
	const line = async () => {
		let worker: Worker;
		try {
			worker = new Worker(new URL("./zip-worker.js", import.meta.url), { type: "module" });
		} catch {
			canWork = false;
			return;
		}
		workers.add(worker);
		while (next < jobs.length && canWork) {
			const index = next++;
			try {
				await pack(index, worker);
			} catch (error) {
				if (!(error instanceof NoWorker)) throw error;
				canWork = false;
				again.push(index);
			}
		}
	};
	try {
		if (canWork) {
			// One processor stays free for the page.
			const count = Math.min(MOST_WORKERS, jobs.length, Math.max(1, (navigator.hardwareConcurrency || 2) - 1));
			await Promise.all(Array.from({ length: count }, line));
		}
		for (const index of again) await pack(index);
		while (next < jobs.length) await pack(next++);
		return results;
	} finally {
		signal?.removeEventListener("abort", stop);
		stop();
	}
}

/** Date and time as MS-DOS wrote them, in steps of two seconds. The format has no years before 1980 or after 2107. */
function dosTime(modified: number): [number, number] {
	const date = new Date(modified);
	const year = date.getFullYear();
	if (!(year >= 1980 && year <= 2107)) return [0, (1 << 5) | 1];
	return [(date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1), ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()];
}

/** The part that is the same in the header before a file and in the table of contents. */
function describe(view: DataView, at: number, { name, method, time, date, crc, packed, size }: { name: Uint8Array; method: number; time: number; date: number; crc: number; packed: number; size: number }) {
	view.setUint16(at, 20, true);
	// The name is UTF-8.
	view.setUint16(at + 2, 0x800, true);
	view.setUint16(at + 4, method, true);
	view.setUint16(at + 6, time, true);
	view.setUint16(at + 8, date, true);
	view.setUint32(at + 10, crc, true);
	view.setUint32(at + 14, packed, true);
	view.setUint32(at + 18, size, true);
	view.setUint16(at + 22, name.length, true);
}

export async function makeZip(items: readonly PackItem[], options: { level?: PackLevel; onProgress?: (percent: number, label?: string) => void; signal?: AbortSignal } = {}): Promise<Blob> {
	const { level = "Normal", onProgress, signal } = options;
	const total = items.reduce((sum, { file }) => sum + file.size, 0);
	if (!items.length) throw new Error("Choose at least one file.");
	if (items.length > 65_535) throw new Error("A ZIP made here holds at most 65,535 files. Pack the folder in parts.");
	const paths = uniquePaths(items.map(({ path }) => path));
	const names = paths.map((path) => new TextEncoder().encode(path));
	const directorySize = names.reduce((sum, name) => sum + 46 + name.length, 0);
	if (total + names.reduce((sum, name) => sum + 30 + name.length, 0) + directorySize > LIMIT) throw new Error("These files are larger than 4 GB together, which is the most a ZIP made here can hold. Pack them in parts.");

	const jobs: (PackJob & { path: string })[] = [];
	for (const [index, { file }] of items.entries()) {
		const path = paths[index];
		if (file.size === 0) continue;
		if (level === "Store" || (level === "Normal" && PACKED.test(path))) jobs.push({ path, file, method: "store" });
		else jobs.push({ path, file, method: "browser", sample: level === "Normal" });
		// JavaScript wins on some files and the browser on others. The smaller result goes into the archive.
		if (level === "Maximum") jobs.push({ path, file, method: "script" });
	}
	const work = jobs.reduce((sum, { file }) => sum + file.size, 0);
	let read = 0;
	const results = await packAll(
		jobs,
		(path, count) => {
			read += count;
			onProgress?.((read / work) * 100, `Packing ${path}`);
		},
		signal,
	);
	const best = new Map<string, Packed>();
	for (const [index, { path }] of jobs.entries()) {
		const old = best.get(path);
		if (!old || (results[index].packed ?? Infinity) < (old.packed ?? Infinity)) best.set(path, results[index]);
	}

	const parts: BlobPart[] = [];
	const directory = new Uint8Array(directorySize + 22);
	const list = new DataView(directory.buffer);
	let offset = 0;
	let at = 0;
	for (const [index, { file, modified }] of items.entries()) {
		const name = names[index];
		const result = best.get(paths[index]);
		const isPacked = result?.packed != null && result.packed < file.size;
		const [time, date] = dosTime(modified ?? Date.now());
		const entry = { name, method: isPacked ? 8 : 0, time, date, crc: result?.crc ?? 0, packed: isPacked ? (result.packed as number) : file.size, size: file.size };
		const header = new Uint8Array(30 + name.length);
		const view = new DataView(header.buffer);
		view.setUint32(0, 0x04034b50, true);
		describe(view, 4, entry);
		header.set(name, 30);
		// A stored file is only referred to, so it does not need memory a second time.
		parts.push(header, ...(isPacked ? (result as Packed).parts : [file]));

		list.setUint32(at, 0x02014b50, true);
		// "Made on Unix": some programs read names from "MS-DOS" in its old alphabet and garble Hindi. Unix also needs file permissions, here rw-r--r--.
		list.setUint16(at + 4, (3 << 8) | 20, true);
		describe(list, at + 6, entry);
		list.setUint32(at + 38, 0o100644 * 0x10000, true);
		list.setUint32(at + 42, offset, true);
		directory.set(name, at + 46);
		at += 46 + name.length;
		offset += header.length + entry.packed;
	}
	list.setUint32(at, 0x06054b50, true);
	list.setUint16(at + 8, items.length, true);
	list.setUint16(at + 10, items.length, true);
	list.setUint32(at + 12, directorySize, true);
	list.setUint32(at + 16, offset, true);
	return new Blob([...parts, directory], { type: "application/zip" });
}

/** Adds ".zip" when it is missing and takes out what file systems do not allow. */
export function zipName(name: string, fallback = "files"): string {
	// biome-ignore lint/suspicious/noControlCharactersInRegex: control characters are not allowed in names
	const plain = name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").replace(/\.zip$/i, "").trim();
	return `${plain || fallback}.zip`;
}
