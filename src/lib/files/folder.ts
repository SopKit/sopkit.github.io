/** Adds up the files of a folder by type, by subfolder and by size. */

export interface FolderFile {
	/** Path inside the chosen folder, with the folder's own name first. */
	path: string;
	bytes: number;
	/** Milliseconds since 1970. */
	modified: number;
}

export interface Group {
	name: string;
	files: number;
	bytes: number;
}

export interface FolderSummary {
	name: string;
	files: number;
	folders: number;
	bytes: number;
	empty: number;
	types: Group[];
	/** Everything below each folder of the first level, and the files that lie beside them. */
	children: Group[];
	largest: FolderFile[];
}

export const NO_EXTENSION = "(no extension)";
export const LOOSE = "(files directly in the folder)";

/** "Photo.JPG" is jpg, "backup.tar.gz" is gz; ".gitignore" and "README" have none. */
export function extensionOf(path: string): string {
	const name = path.slice(path.lastIndexOf("/") + 1);
	const dot = name.lastIndexOf(".");
	return dot > 0 && dot < name.length - 1 ? name.slice(dot + 1).toLowerCase() : NO_EXTENSION;
}

function add(groups: Map<string, Group>, name: string, bytes: number) {
	const group = groups.get(name);
	if (group) {
		group.files++;
		group.bytes += bytes;
	} else {
		groups.set(name, { name, files: 1, bytes });
	}
}

/** `folders` lists folders that are known besides those on the way to a file, such as empty ones. */
export function summarise(files: FolderFile[], folders: string[] = []): FolderSummary {
	const types = new Map<string, Group>();
	const children = new Map<string, Group>();
	const seen = new Set<string>(folders);
	const roots = new Set([...files.map((f) => f.path), ...folders].map((path) => path.split("/", 1)[0]));
	const single = roots.size === 1;
	let bytes = 0;
	let empty = 0;
	for (const file of files) {
		bytes += file.bytes;
		if (file.bytes === 0) empty++;
		add(types, extensionOf(file.path), file.bytes);
		const parts = file.path.split("/");
		const level = single ? 1 : 0;
		add(children, parts.length > level + 1 ? parts[level] : LOOSE, file.bytes);
		for (let depth = parts.length - 1; depth > 0; depth--) {
			const folder = parts.slice(0, depth).join("/");
			if (seen.has(folder)) break;
			seen.add(folder);
		}
	}
	const bySize = (a: Group, b: Group) => b.bytes - a.bytes || b.files - a.files || (a.name < b.name ? -1 : 1);
	const name = single ? ([...roots][0] ?? "") : `${roots.size} items`;
	// The chosen folder itself is not one of its subfolders.
	if (single) seen.delete(name);
	return {
		name,
		files: files.length,
		folders: seen.size,
		bytes,
		empty,
		types: [...types.values()].sort(bySize),
		children: [...children.values()].sort(bySize),
		largest: [...files].sort((a, b) => b.bytes - a.bytes || (a.path < b.path ? -1 : 1)),
	};
}

/** Decimal units, as macOS and most Linux file managers show them. */
export function showSize(bytes: number): string {
	if (bytes < 1000) return `${bytes} B`;
	const units = ["KB", "MB", "GB", "TB"];
	let value = bytes;
	let unit = -1;
	do {
		value /= 1000;
		unit++;
	} while (Number(value.toFixed(1)) >= 1000 && unit < units.length - 1);
	return `${value.toFixed(1)} ${units[unit]}`;
}

/** Walks folders dropped on the page. Must be called with entries taken during the drop event. */
export async function readDropped(entries: FileSystemEntry[], progress: (count: number) => void, cancelled: () => boolean): Promise<{ files: FolderFile[]; folders: string[]; unread: number }> {
	const files: FolderFile[] = [];
	const folders: string[] = [];
	let unread = 0;
	const queue = [...entries];
	for (let i = 0; i < queue.length && !cancelled(); i++) {
		const entry = queue[i];
		const path = entry.fullPath.replace(/^\//, "");
		try {
			if (entry.isFile) {
				const file = await new Promise<File>((resolve, reject) => (entry as FileSystemFileEntry).file(resolve, reject));
				files.push({ path, bytes: file.size, modified: file.lastModified });
				if (files.length % 500 === 0) progress(files.length);
			} else {
				folders.push(path);
				const reader = (entry as FileSystemDirectoryEntry).createReader();
				// Browsers hand out the content in portions of about 100 until an empty one.
				for (;;) {
					const part = await new Promise<FileSystemEntry[]>((resolve, reject) => reader.readEntries(resolve, reject));
					if (part.length === 0) break;
					queue.push(...part);
				}
			}
		} catch {
			unread++;
		}
	}
	return { files, folders, unread };
}
