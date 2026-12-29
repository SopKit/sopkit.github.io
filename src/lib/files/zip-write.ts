/** Packs files into a ZIP without holding all of them in memory at once. */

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

export async function makeZip(items: readonly PackItem[], options: { level?: PackLevel; onProgress?: (percent: number, label?: string) => void; signal?: AbortSignal } = {}): Promise<Blob> {
	const total = items.reduce((sum, { file }) => sum + file.size, 0);
	if (!items.length) throw new Error("Choose at least one file.");
	if (items.length > 65_535) throw new Error("A ZIP made here holds at most 65,535 files. Pack the folder in parts.");
	if (total > LIMIT - items.length * 300) throw new Error("These files are larger than 4 GB together, which is the most a ZIP made here can hold. Pack them in parts.");
	const { Zip, ZipDeflate, ZipPassThrough } = await import("fflate");
	const pieces: Blob[] = [];
	let waiting: Uint8Array<ArrayBuffer>[] = [];
	let waitingBytes = 0;
	let failure: Error | null = null;
	const zip = new Zip((error, chunk) => {
		if (error) failure = error;
		else if (chunk.length) {
			waiting.push(chunk as Uint8Array<ArrayBuffer>);
			waitingBytes += chunk.length;
			// A Blob can move to the disk, an array cannot.
			if (waitingBytes > 16_000_000) {
				pieces.push(new Blob(waiting));
				waiting = [];
				waitingBytes = 0;
			}
		}
	});
	const paths = uniquePaths(items.map(({ path }) => path));
	let read = 0;
	for (const [index, { file, modified }] of items.entries()) {
		const path = paths[index];
		const store = options.level === "Store" || (options.level !== "Maximum" && PACKED.test(path)) || file.size === 0;
		const entry = store ? new ZipPassThrough(path) : new ZipDeflate(path, { level: options.level === "Maximum" ? 9 : 6 });
		// The format cannot store years before 1980 or after 2107.
		const date = new Date(modified ?? Date.now());
		entry.mtime = date.getFullYear() < 1980 || date.getFullYear() > 2107 ? new Date(1980, 0, 1) : date;
		zip.add(entry);
		const reader = file.stream().getReader();
		try {
			for (;;) {
				const { done, value } = await reader.read();
				if (options.signal?.aborted) throw new Error("Cancelled.");
				if (done) break;
				entry.push(value);
				read += value.length;
				options.onProgress?.((read / Math.max(1, total)) * 100, `Packing ${path}`);
				if (failure) throw failure;
			}
		} catch (error) {
			if (error instanceof DOMException) throw new Error(`"${path}" could not be read. It may have been moved, changed or deleted after you chose it.`);
			throw error;
		} finally {
			reader.cancel().catch(() => {});
		}
		entry.push(new Uint8Array(), true);
	}
	zip.end();
	if (failure) throw failure;
	return new Blob([...pieces, ...waiting], { type: "application/zip" });
}

/** Adds ".zip" when it is missing and takes out what file systems do not allow. */
export function zipName(name: string, fallback = "files"): string {
	// biome-ignore lint/suspicious/noControlCharactersInRegex: control characters are not allowed in names
	const plain = name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").replace(/\.zip$/i, "").trim();
	return `${plain || fallback}.zip`;
}
