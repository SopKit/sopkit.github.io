import { csvCell } from "./annotations";

/** The bookmarks of a PDF as text and as a table. */
export interface Bookmark {
	title: string;
	/** 1-based, or null when the bookmark leads to no page of this file. */
	page: number | null;
	url?: string;
	children?: Bookmark[];
}

export function flatten(bookmarks: readonly Bookmark[], level = 1): { level: number; title: string; page: number | null; url: string }[] {
	return bookmarks.flatMap(({ title, page, url, children }) => [{ level, title: title.replace(/\s+/g, " ").trim(), page, url: url ?? "" }, ...flatten(children ?? [], level + 1)]);
}

/** Two blanks per level, then dots up to the page number. */
export function outlineText(bookmarks: readonly Bookmark[]): string {
	const rows = flatten(bookmarks).map(({ level, title, page, url }) => ({ left: "  ".repeat(level - 1) + title, right: page ? String(page) : url || "no page" }));
	const width = Math.min(72, Math.max(...rows.map(({ left }) => left.length)) + 4);
	return rows.map(({ left, right }) => `${left} ${".".repeat(Math.max(3, width - left.length))} ${right}`).join("\n");
}

export function outlineCsv(bookmarks: readonly Bookmark[]): string {
	const rows = [["Level", "Title", "Page", "Link"], ...flatten(bookmarks).map(({ level, title, page, url }) => [level, title, page ?? "", url])];
	return `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}\r\n`;
}
