import { PdfFileError } from "./open-pdf";

/**
 * Bookmarks as plain lines, one per bookmark: "Title | 12". Two spaces or a
 * tab at the start put a bookmark under the one above it. A contents page
 * copied from a book ("Title ..... 12") is understood too.
 */

export interface Bookmark {
	title: string;
	page?: number | null;
	url?: string;
	children?: Bookmark[];
}

export interface BookmarkRow {
	title: string;
	depth: number;
	page?: number;
	url?: string;
}

const INDENT = "  ";

export function toLines(bookmarks: Bookmark[], depth = 0): string {
	return bookmarks
		.flatMap(({ title, page, url, children }) => {
			const target = url ?? page;
			return [`${INDENT.repeat(depth)}${title.replace(/\s+/g, " ").trim() || "Untitled"}${target ? ` | ${target}` : ""}`, ...(children?.length ? [toLines(children, depth + 1)] : [])];
		})
		.join("\n");
}

/** Reads the lines. `offset` is added to every page number, for books whose page 1 is not the first sheet. */
export function readLines(text: string, pageCount: number, offset = 0): BookmarkRow[] {
	const rows: BookmarkRow[] = [];
	const lines = text.replace(/\r\n?/g, "\n").split("\n");
	lines.forEach((line, index) => {
		if (!line.trim()) return;
		const where = `Line ${index + 1}`;
		const [space] = /^[\t ]*/.exec(line) as RegExpExecArray;
		const depth = Math.floor([...space].reduce((width, char) => width + (char === "\t" ? 2 : 1), 0) / 2);
		const body = line.trim();
		const match = /^(.*?)\s*(?:\||\t|\.{2,}|(?:\s\.){2,}|\u2026+)[\s.]*(\d+|https?:\/\/\S+)$/i.exec(body);
		const title = (match ? match[1] : body.replace(/\s*\|\s*$/, "")).trim();
		if (match && !title) throw new PdfFileError(`${where} has a page number but no title.`);
		if (!match && body.includes("|") && !/\|\s*$/.test(body)) throw new PdfFileError(`${where}: after the | write a page number or a web address, for example "${title.split("|")[0].trim() || "Chapter 1"} | 5".`);
		const last = rows[rows.length - 1];
		if (depth > (last ? last.depth + 1 : 0)) throw new PdfFileError(`${where} is indented too far. Start it with ${last ? `at most ${(last.depth + 1) * 2} spaces` : "no space"}.`);
		if (!match) {
			rows.push({ title, depth });
			return;
		}
		if (!/^\d+$/.test(match[2])) {
			rows.push({ title, depth, url: match[2] });
			return;
		}
		const page = Number(match[2]) + offset;
		if (page < 1 || page > pageCount) {
			throw new PdfFileError(`${where}: "${title}" would lead to page ${page}, but the PDF has ${pageCount} ${pageCount === 1 ? "page" : "pages"}.${offset ? " Check the number that is added to every page." : ""}`);
		}
		rows.push({ title, depth, page });
	});
	return rows;
}

/** Puts the rows back into a tree, the way the PDF stores them. */
export function toTree(rows: BookmarkRow[]): Bookmark[] {
	const top: Bookmark[] = [];
	const open: Bookmark[][] = [top];
	for (const { title, depth, page, url } of rows) {
		const bookmark: Bookmark = { title, ...(page !== undefined && { page }), ...(url && { url }) };
		open.length = depth + 1;
		open[depth].push(bookmark);
		bookmark.children = [];
		open.push(bookmark.children);
	}
	const tidy = (list: Bookmark[]): Bookmark[] => list.map(({ children, ...rest }) => (children?.length ? { ...rest, children: tidy(children) } : rest));
	return tidy(top);
}
