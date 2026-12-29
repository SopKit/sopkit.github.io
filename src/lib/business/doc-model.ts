/** One finished business document, ready to draw on screen, on paper or in a PDF file. */

export type PaperSize = "A4" | "Letter";

export interface DocParty {
	label: string;
	name: string;
	details: string;
}

export interface DocColumn {
	label: string;
	align?: "left" | "right";
	/** Relative width; the widths of a table add up to its full width. */
	width: number;
}

export interface DocTotal {
	label: string;
	value: string;
	strong?: boolean;
}

export interface DocTable {
	title?: string;
	columns: DocColumn[];
	rows: string[][];
}

export interface DocModel {
	title: string;
	/** Line printed under the title, e.g. "Original for recipient". */
	subtitle?: string;
	/** Data URL of a PNG or JPEG logo. */
	logo?: string;
	from: DocParty;
	parties: DocParty[];
	meta: [string, string][];
	items: DocTable;
	totals: DocTotal[];
	words?: string;
	summary?: DocTable;
	blocks: { title: string; text: string }[];
	signatures: string[];
	footnote?: string;
}

/** Safe download name from a document number such as "INV/2026-27/001". */
export function docFileName(title: string, reference: string): string {
	const clean = (text: string) =>
		text
			.normalize("NFKD")
			.replace(/[^a-zA-Z0-9._-]+/g, "-")
			.replace(/^[-.]+|[-.]+$/g, "");
	return [clean(title).toLowerCase(), clean(reference)].filter(Boolean).join("-") || "document";
}
