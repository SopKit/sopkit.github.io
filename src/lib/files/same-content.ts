/** Compares files by their bytes, in pieces, so that large files do not have to fit in memory. */
import { openFileHasher } from "@/lib/security/file-checksum";

const PIECE = 8_000_000;

interface Named extends Blob {
	name: string;
	webkitRelativePath?: string;
	lastModified?: number;
}

export interface Control {
	onProgress?: (percent: number, label?: string) => void;
	signal?: AbortSignal;
}

export const pathOf = (file: Named) => file.webkitRelativePath || file.name;
export const plainSize = (bytes: number) => (bytes < 1024 ? `${bytes} ${bytes === 1 ? "byte" : "bytes"}` : bytes < 1048576 ? `${(bytes / 1024).toFixed(1)} KB` : bytes < 1073741824 ? `${(bytes / 1048576).toFixed(1)} MB` : `${(bytes / 1073741824).toFixed(2)} GB`);
const cannotRead = (file: Named) => new Error(`"${pathOf(file)}" could not be read. It may have been moved, changed or deleted after you chose it.`);

async function piece(file: Named, start: number): Promise<Uint8Array<ArrayBuffer>> {
	try {
		return new Uint8Array(await file.slice(start, start + PIECE).arrayBuffer());
	} catch {
		throw cannotRead(file);
	}
}

export interface DuplicateGroup<T> {
	bytes: number;
	files: T[];
}

export interface DuplicateReport<T> {
	groups: DuplicateGroup<T>[];
	/** Files of 0 bytes. They are equal, but deleting them frees nothing. */
	empty: T[];
	/** Bytes that would be free if one file of each group stayed. */
	wasted: number;
}

/**
 * Only files of the same size can be equal, so only those are read. Each group
 * is then split again and again by the SHA-256 of the next piece, until its
 * files differ or end.
 */
export async function findDuplicates<T extends Named>(files: readonly T[], { onProgress, signal }: Control = {}): Promise<DuplicateReport<T>> {
	const bySize = new Map<number, T[]>();
	for (const file of new Set(files)) bySize.set(file.size, [...(bySize.get(file.size) ?? []), file]);
	const empty = bySize.get(0) ?? [];
	bySize.delete(0);
	const candidates = [...bySize].filter(([, list]) => list.length > 1);
	const total = candidates.reduce((sum, [size, list]) => sum + size * list.length, 0);
	let read = 0;
	const groups: DuplicateGroup<T>[] = [];
	const hasher = openFileHasher(signal);
	try {
		for (const [bytes, list] of candidates) {
			let open = [list];
			for (let start = 0; start < bytes && open.length; start += PIECE) {
				const next: T[][] = [];
				for (const group of open) {
					const split = new Map<string, T[]>();
					for (const file of group) {
						const data = file.slice(start, start + PIECE);
						const digests = await hasher.digest(data, ["SHA-256"]).catch(() => {
							throw signal?.aborted ? new Error("Cancelled.") : cannotRead(file);
						});
						const digest = digests["SHA-256"] ?? "";
						split.set(digest, [...(split.get(digest) ?? []), file]);
						read += data.size;
						onProgress?.((read / total) * 100, `Comparing ${file.name}`);
					}
					next.push(...[...split.values()].filter((part) => part.length > 1));
				}
				open = next;
			}
			groups.push(...open.map((group) => ({ bytes, files: group })));
		}
	} finally {
		hasher.close();
	}
	groups.sort((a, b) => b.bytes * (b.files.length - 1) - a.bytes * (a.files.length - 1));
	return { groups, empty: empty.length > 1 ? empty : [], wasted: groups.reduce((sum, { bytes, files: list }) => sum + bytes * (list.length - 1), 0) };
}

const some = (count: number, word: string) => `${count.toLocaleString("en-US")} ${word}${count === 1 ? "" : "s"}`;

export function duplicatesText<T extends Named>({ groups, empty, wasted }: DuplicateReport<T>, checked: number): string {
	const extra = groups.reduce((sum, { files }) => sum + files.length - 1, 0);
	const lines = groups.length
		? [`${some(groups.length, "group")} of identical files among ${some(checked, "file")}. Keeping one of each would free ${plainSize(wasted)} (${some(extra, "file")}).`, ...groups.map(({ bytes, files }, index) => [`\nGroup ${index + 1}: ${files.length} copies, ${plainSize(bytes)} each`, ...files.map((file) => `  ${pathOf(file)}`)].join("\n"))]
		: [`No identical files among ${some(checked, "file")}.`];
	if (empty.length) lines.push(`\nEmpty files (0 bytes), not counted as duplicates\n${empty.map((file) => `  ${pathOf(file)}`).join("\n")}`);
	return lines.join("\n");
}

const cell = (value: string | number) => {
	const text = typeof value === "string" && /^[=+\-@]/.test(value) ? `'${value}` : String(value);
	return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export function duplicatesCsv<T extends Named>({ groups }: DuplicateReport<T>): string {
	const rows: (string | number)[][] = [["Group", "Path", "Bytes", "Modified"], ...groups.flatMap(({ bytes, files }, index) => files.map((file) => [index + 1, pathOf(file), bytes, file.lastModified ? new Date(file.lastModified).toISOString() : ""]))];
	return `\uFEFF${rows.map((row) => row.map(cell).join(",")).join("\r\n")}\r\n`;
}

export interface Comparison {
	same: boolean;
	/** Position of the first byte that is not equal, or -1. */
	first: number;
	/** Bytes that differ at the same position, up to the end of the shorter file. */
	different: number;
	/** The bytes at the first difference, or -1 past the end of a file. */
	values: [number, number];
	/** Line of the first difference when everything before it is text, otherwise 0. */
	line: number;
}

export async function compareFiles(a: Named, b: Named, { onProgress, signal }: Control = {}): Promise<Comparison> {
	const shorter = Math.min(a.size, b.size);
	let first = -1;
	let different = 0;
	let values: [number, number] = [-1, -1];
	let line = 1;
	let isText = true;
	for (let start = 0; start < shorter; start += PIECE) {
		if (signal?.aborted) throw new Error("Cancelled.");
		const [left, right] = await Promise.all([piece(a, start), piece(b, start)]);
		const end = Math.min(left.length, right.length);
		for (let i = 0; i < end; i++) {
			if (left[i] !== right[i]) {
				different++;
				if (first < 0) {
					first = start + i;
					values = [left[i], right[i]];
					// A zero byte nearby means that the files are not text, so a line number would mean nothing.
					if (left.subarray(i, i + 1000).includes(0) || right.subarray(i, i + 1000).includes(0)) isText = false;
				}
			} else if (first < 0) {
				if (left[i] === 10) line++;
				else if (left[i] === 0) isText = false;
			}
		}
		onProgress?.(((start + end) / shorter) * 100, "Comparing");
	}
	if (first < 0 && a.size !== b.size) {
		first = shorter;
		const more = a.size > b.size ? a : b;
		const next = new Uint8Array(await more.slice(shorter, shorter + 1).arrayBuffer())[0];
		values = more === a ? [next, -1] : [-1, next];
	}
	return { same: first < 0, first, different, values, line: first >= 0 && isText ? line : 0 };
}

const show = (byte: number) => (byte < 0 ? "end of file" : `${byte.toString(16).padStart(2, "0").toUpperCase()}${byte > 32 && byte < 127 ? ` (${String.fromCharCode(byte)})` : ""}`);

export function comparisonText(a: Named, b: Named, result: Comparison): string {
	const exact = (bytes: number) => `${bytes.toLocaleString("en-US")} ${bytes === 1 ? "byte" : "bytes"}`;
	const sizes = [`${a.name}: ${exact(a.size)}`, `${b.name}: ${exact(b.size)}`];
	if (result.same) return [a.size ? "The files are identical, byte for byte." : "Both files are empty, so they are identical.", "", ...sizes].join("\n");
	const gap = Math.abs(a.size - b.size);
	const shared = Math.min(a.size, b.size);
	const place = `${result.first.toLocaleString("en-US")} (hex ${result.first.toString(16).toUpperCase()})`;
	const onlyLonger = result.different === 0;
	return [
		"The files are different.",
		"",
		...sizes,
		...(gap ? [`Size difference: ${exact(gap)}`] : ["Same size, different content"]),
		onlyLonger
			? shared === 0
				? "One of the files is empty."
				: `The first ${exact(shared)} are equal. The longer file only has more at its end.`
			: `First difference at offset ${place}${result.line ? `, line ${result.line.toLocaleString("en-US")}` : ""}: ${show(result.values[0])} against ${show(result.values[1])}`,
		...(onlyLonger ? [] : [`Bytes that differ: ${result.different.toLocaleString("en-US")} of ${shared.toLocaleString("en-US")} compared (${result.different / shared < 0.0001 ? "less than 0.01" : ((result.different / shared) * 100).toFixed(2)}%)`]),
	].join("\n");
}
