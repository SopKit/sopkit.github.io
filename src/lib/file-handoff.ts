/**
 * Passes finished files from one tool to the next, so "Compress PDF, then
 * Protect PDF" needs no download and no second file picker. The files wait in
 * this tab's memory only, for one page change.
 */
let waiting: { files: File[]; path: string; at: number } | null = null;

/** A visitor who comes back to the page much later did not ask for the old file. */
const KEEP_MS = 120_000;

const clean = (path: string) => path.replace(/[?#].*$/, "").replace(/\/+$/, "") || "/";

export function handOver(files: File[], path: string, now = Date.now()): void {
	waiting = files.length ? { files, path: clean(path), at: now } : null;
}

/** Gives the waiting files to the page they were meant for, once. Files the tool cannot take stay out. */
export function takeOver(path: string, accepts: (file: File) => boolean, now = Date.now()): File[] {
	if (!waiting || waiting.path !== clean(path)) return [];
	const { files, at } = waiting;
	const usable = now - at <= KEEP_MS ? files.filter(accepts) : [];
	if (usable.length || now - at > KEEP_MS) waiting = null;
	return usable;
}
