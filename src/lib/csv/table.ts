/** Reads delimited text into rows of plain strings and writes it back in the same style. Values are never converted. */
import Papa from "papaparse";

export interface CsvTable {
	/** Column names as they stand in the file; may repeat or be empty. */
	header: string[];
	rows: string[][];
	/** Position of each row in the file, counting the header as row 1. */
	numbers: number[];
	hasHeader: boolean;
	delimiter: string;
	newline: "\n" | "\r\n";
	/** Written back at the start of the file, so that Excel recognises UTF-8. */
	bom: boolean;
	encoding: string;
	/** Row numbers with fewer or more cells than the header. */
	uneven: number[];
	blankLines: number;
}

export interface Source {
	text: string;
	encoding: string;
	bom: boolean;
}

export const DELIMITER_NAMES: Record<string, string> = { ",": "commas", ";": "semicolons", "\t": "tabs", "|": "pipes" };

/** Bytes to text. Files that are not Unicode are read as Windows-1252, the usual result of "CSV" in older Excel. */
export function decodeCsv(bytes: Uint8Array): Source {
	if (bytes[0] === 0xff && bytes[1] === 0xfe) return { text: new TextDecoder("utf-16le").decode(bytes), encoding: "UTF-16", bom: true };
	if (bytes[0] === 0xfe && bytes[1] === 0xff) return { text: new TextDecoder("utf-16be").decode(bytes), encoding: "UTF-16", bom: true };
	const bom = bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf;
	if (bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 3) throw new Error("This is an Excel or ZIP file, not a CSV. In Excel, use File > Save As and choose CSV UTF-8 (Comma delimited).");
	try {
		const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
		if (text.slice(0, 2000).includes("\u0000")) throw new Error("This does not look like a text file.");
		return { text, encoding: "UTF-8", bom };
	} catch (error) {
		if (!(error instanceof TypeError)) throw error;
		return { text: new TextDecoder("windows-1252").decode(bytes), encoding: "Windows-1252", bom: true };
	}
}

/**
 * Finds the separator from the first rows. The one that cuts most rows into as many cells as the first row wins,
 * so "name;price" over "Anna;1,50" is read with semicolons although every value holds a comma.
 */
function detectDelimiter(text: string): string {
	const samples = [",", ";", "\t", "|"].map((delimiter) => ({ delimiter, rows: Papa.parse<string[]>(text, { delimiter, preview: 60, skipEmptyLines: "greedy" }).data }));
	// Title lines above a table hold no separator, so the first row that does is the one to go by.
	for (let start = 0; start < 5; start++) {
		let best = { delimiter: "", share: 0, cells: 0 };
		for (const { delimiter, rows } of samples) {
			const cells = rows[start]?.length ?? 0;
			if (cells < 2) continue;
			const below = rows.slice(start);
			const share = below.filter((row) => row.length === cells).length / below.length;
			if (share > best.share || (share === best.share && cells > best.cells)) best = { delimiter, share, cells };
		}
		if (best.delimiter) return best.delimiter;
	}
	return ",";
}

export function readCsv(source: Source | string, options: { delimiter?: string; hasHeader?: boolean } = {}): CsvTable {
	const given = typeof source === "string" ? { text: source, encoding: "UTF-8", bom: false } : source;
	const text = given.text.replace(/^\ufeff/, "");
	if (!text.trim()) throw new Error("There is no data yet. Paste a table or choose a CSV file.");
	const { data, errors, meta } = Papa.parse<string[]>(text, { delimiter: options.delimiter || detectDelimiter(text), skipEmptyLines: false });
	const broken = errors.find((e) => e.type === "Quotes");
	if (broken) {
		throw new Error(`A quotation mark around row ${(broken.row ?? 0) + 1} is never closed or is followed by stray text. A quote inside a quoted cell has to be doubled, like "say ""hi""".`);
	}
	const hasHeader = options.hasHeader !== false;
	const kept: string[][] = [];
	const numbers: number[] = [];
	let blankLines = 0;
	for (const [i, row] of data.entries()) {
		if (row.length === 1 && row[0].trim() === "") {
			// The line break at the very end of a file does not start a row.
			if (i < data.length - 1) blankLines++;
			continue;
		}
		kept.push(row);
		numbers.push(i + 1);
	}
	const expected = kept[0].length;
	const width = kept.reduce((most, row) => Math.max(most, row.length), 0);
	const uneven: number[] = [];
	for (const [i, row] of kept.entries()) {
		if (row.length !== expected) uneven.push(numbers[i]);
		while (row.length < width) row.push("");
	}
	const header = hasHeader ? kept.shift() : Array.from({ length: width }, () => "");
	if (hasHeader) numbers.shift();
	return {
		header,
		rows: kept,
		numbers,
		hasHeader,
		delimiter: meta.delimiter,
		newline: /\r\n/.test(text.slice(0, 100_000)) ? "\r\n" : "\n",
		bom: given.bom,
		encoding: given.encoding,
		uneven,
		blankLines,
	};
}

/** A name to show for every column, also when the file repeats or omits names. */
export function columnLabels(table: Pick<CsvTable, "header">): string[] {
	const seen = new Map<string, number>();
	return table.header.map((name, i) => {
		const label = name.trim().replace(/\s+/g, " ") || `Column ${i + 1}`;
		const times = (seen.get(label) ?? 0) + 1;
		seen.set(label, times);
		return times > 1 ? `${label} (${times})` : label;
	});
}

export type CsvStyle = Pick<CsvTable, "delimiter" | "newline" | "bom">;

/** Joins rows again. Cells are quoted only where the format needs it. */
export function writeCsv(rows: string[][], style: CsvStyle): string {
	return (style.bom ? "\ufeff" : "") + Papa.unparse(rows, { delimiter: style.delimiter, newline: style.newline }) + style.newline;
}

/** Rows ready for writing: the column names first, if the file has them. */
export const withHeader = (table: Pick<CsvTable, "header" | "hasHeader">, rows: string[][]) => (table.hasHeader ? [table.header, ...rows] : rows);
