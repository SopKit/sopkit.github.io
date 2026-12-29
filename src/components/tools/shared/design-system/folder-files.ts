import { matchesAccept } from "./accept";

const byPath = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

/** Path inside the chosen folder when there is one, otherwise the file name. */
export function filePath(file: File): string {
	return file.webkitRelativePath || file.name;
}

/** Sorts by path with numbers in counting order, so "page 2" comes before "page 10". */
export function sortFilesByName(files: readonly File[]): File[] {
	return [...files].sort((a, b) => byPath.compare(filePath(a), filePath(b)));
}

/**
 * Files of a folder that the tool can use, in name order. Hidden files such as
 * `.DS_Store` and `Thumbs.db` are never what the visitor meant.
 */
export function usableFolderFiles(files: readonly File[], accept?: string): File[] {
	return sortFilesByName(
		files.filter(
			(file) => !file.name.startsWith(".") && file.name !== "Thumbs.db" && file.name !== "desktop.ini" && matchesAccept(file, accept),
		),
	);
}

async function readEntry(entry: FileSystemEntry, out: File[]): Promise<void> {
	if (entry.isFile) {
		const file = await new Promise<File>((resolve, reject) => (entry as FileSystemFileEntry).file(resolve, reject));
		// Dropped files have no relative path; keep it so same-named files in subfolders stay distinct.
		Object.defineProperty(file, "webkitRelativePath", { value: entry.fullPath.replace(/^\//, ""), configurable: true });
		out.push(file);
		return;
	}
	const reader = (entry as FileSystemDirectoryEntry).createReader();
	// readEntries returns the folder in batches (100 at a time in Chromium) until it is empty.
	for (;;) {
		const batch = await new Promise<FileSystemEntry[]>((resolve, reject) => reader.readEntries(resolve, reject));
		if (batch.length === 0) return;
		for (const child of batch) await readEntry(child, out);
	}
}

/** The dropped folders of a drag event, or an empty list. Must be called before the event handler returns. */
export function droppedFolders(transfer: DataTransfer): FileSystemEntry[] {
	return Array.from(transfer.items ?? [])
		.map((item) => (item.kind === "file" ? item.webkitGetAsEntry?.() : null))
		.filter((entry): entry is FileSystemEntry => Boolean(entry?.isDirectory));
}

/** Every file under the given folders, including subfolders. */
export async function readFolders(folders: readonly FileSystemEntry[]): Promise<File[]> {
	const out: File[] = [];
	for (const folder of folders) await readEntry(folder, out);
	return out;
}
