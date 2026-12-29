/** Turns the notes that pdf.js finds on a page into a list a person can read. */

export interface PdfNote {
	page: number;
	type: string;
	/** What the reader wrote. */
	comment: string;
	/** Text of the page under a highlight, underline or strikethrough. */
	marked: string;
	author: string;
	/** "2026-01-02 03:04", or empty. */
	date: string;
	link: string;
	/** Lower left and upper right corner in points. */
	rectangle: number[];
}

interface RawAnnotation {
	subtype?: string;
	rect?: number[];
	titleObj?: { str?: string };
	contentsObj?: { str?: string };
	richText?: { str?: string };
	overlaidText?: string;
	modificationDate?: string | null;
	creationDate?: string | null;
	inReplyTo?: string;
	url?: string;
	unsafeUrl?: string;
	dest?: unknown;
}

export const TYPE_NAMES: Record<string, string> = {
	Text: "Note", FreeText: "Text box", Highlight: "Highlight", Underline: "Underline", StrikeOut: "Strikethrough", Squiggly: "Wavy underline", Ink: "Drawing", Stamp: "Stamp",
	Square: "Rectangle", Circle: "Ellipse", Line: "Line", Polygon: "Polygon", PolyLine: "Line", Caret: "Insertion mark", FileAttachment: "Attached file", Link: "Link", Redact: "Redaction mark",
};
const MARKED = new Set(["Highlight", "Underline", "StrikeOut", "Squiggly"]);

export function readableDate(value: string | null | undefined): string {
	const match = /^(?:D:)?(\d{4})(\d{2})(\d{2})(?:(\d{2})(\d{2}))?/.exec(value ?? "");
	if (!match) return "";
	const [, year, month, day, hour, minute] = match;
	return `${year}-${month}-${day}${hour ? ` ${hour}:${minute}` : ""}`;
}

const tidy = (text: string | undefined) => (text ?? "").replace(/\r\n?/g, "\n").trim();
const inLine = (text: string | undefined) => tidy(text).replace(/(\p{L})[-\u00AD\u2010]\s*\n\s*(?=\p{Ll})/gu, "$1").replace(/\s+/g, " ");

/** Form fields and the empty windows of notes are left out. `target` is the page a link inside the document leads to. */
export function describeNote(raw: RawAnnotation, page: number, target?: number | null): PdfNote | null {
	const kind = raw.subtype ?? "";
	if (kind === "Popup" || kind === "Widget") return null;
	return {
		page,
		type: raw.inReplyTo ? "Reply" : (TYPE_NAMES[kind] ?? (kind || "Unknown")),
		comment: tidy(raw.contentsObj?.str) || tidy(raw.richText?.str),
		marked: MARKED.has(kind) ? inLine(raw.overlaidText) : "",
		author: tidy(raw.titleObj?.str),
		date: readableDate(raw.modificationDate ?? raw.creationDate),
		link: raw.url || raw.unsafeUrl || (target ? `page ${target}` : ""),
		rectangle: (raw.rect ?? []).map((value) => Math.round(value * 100) / 100),
	};
}

export function notesText(notes: readonly PdfNote[]): string {
	const lines: string[] = [];
	let page = 0;
	for (const note of notes) {
		if (note.page !== page) {
			page = note.page;
			lines.push(`${lines.length ? "\n" : ""}Page ${page}`);
		}
		const by = [note.author, note.date].filter(Boolean).join(", ");
		lines.push(`- ${note.type}${by ? ` (${by})` : ""}${note.link ? `: ${note.link}` : ""}`);
		if (note.marked) lines.push(`  "${note.marked}"`);
		if (note.comment) lines.push(...note.comment.split("\n").map((line) => `  ${line}`));
	}
	return lines.join("\n");
}

/** Quotes a cell where needed. A leading = + - or @ gets an apostrophe, because spreadsheets would run it as a formula. */
export function csvCell(value: string | number): string {
	const text = typeof value === "string" && /^[=+\-@\t]/.test(value) ? `'${value}` : String(value);
	return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function notesCsv(notes: readonly PdfNote[]): string {
	const rows: (string | number)[][] = [["Page", "Type", "Marked text", "Comment", "Author", "Date", "Link"], ...notes.map((note) => [note.page, note.type, note.marked, note.comment, note.author, note.date, note.link])];
	return `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}\r\n`;
}
