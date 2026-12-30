/**
 * Column names for tools that ask for a column of the visitor's own table: reads the first part of the file and picks a
 * sensible column, so nobody has to type a name exactly as it stands in the file.
 */
import { detectType } from "./operations";
import { decodeCsv, readCsv, type CsvTable } from "./table";

/**
 * What a field wants: `text` the first column of words, `parts` one whose cells can be cut into pieces, `groups` one with
 * few different values, `number` the last column of numbers (an ID comes first), `shared` a name both tables have.
 */
export type ColumnGuess = "text" | "parts" | "groups" | "number" | "longitude" | "latitude" | "shared";

export interface ColumnSource {
	/** Name of the file field; the file wins over the text, as in the tools themselves. */
	file: string;
	/** Name of the text field. */
	text: string;
}

export interface ColumnRequest extends ColumnSource {
	guess?: ColumnGuess;
	/** The field takes several names, one on each line. */
	many?: boolean;
	/** The field may stay empty. */
	optional?: boolean;
	/** The second table, for `shared`. */
	other?: ColumnSource;
}

export interface TableColumns {
	names: string[];
	isNumber: boolean[];
	/** Share of filled cells that hold a space, comma, slash or another separator inside. */
	parts: number[];
	/** How many different values the first rows hold. */
	different: number[];
	rows: number;
}

/** Enough for the header and a few hundred rows, and quick on a phone. */
const HEAD_BYTES = 256 * 1024;
const MOST_ROWS = 500;

export const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

function describe(table: CsvTable): TableColumns | null {
	const rows = table.rows.slice(0, MOST_ROWS);
	const result: TableColumns = { names: [], isNumber: [], parts: [], different: [], rows: rows.length };
	for (const [index, name] of table.header.entries()) {
		// The tools find a column by its name, so a nameless one and the second of two equal names cannot be asked for.
		if (!name.trim() || /[\r\n]/.test(name) || result.names.some((known) => sameName(known, name))) continue;
		const cells = rows.map((row) => row[index]).filter((cell) => cell.trim() !== "");
		result.names.push(name.trim());
		result.isNumber.push(detectType(cells, { delimiter: table.delimiter, dayFirst: true }).startsWith("number"));
		result.parts.push(cells.filter((cell) => /\S[\s,;/|-]+\S/.test(cell.trim())).length / Math.max(1, cells.length));
		result.different.push(new Set(cells).size);
	}
	return result.names.length ? result : null;
}

/** Null when the text holds no table yet. */
export function columnsOfText(text: string, isCut = false): TableColumns | null {
	const whole = isCut ? text.slice(0, text.lastIndexOf("\n") + 1) || text : text;
	const lines = whole.split("\n");
	// The cut can fall inside a quoted cell that runs over several lines. Without its last lines the part is whole again.
	const ends = isCut ? [lines.length, lines.length - 2, lines.length - 3, lines.length - 4, 20, 1] : [lines.length];
	for (const end of ends) {
		try {
			return describe(readCsv(lines.slice(0, end).join("\n")));
		} catch {
			// Not a table yet, or not in this part.
		}
	}
	return null;
}

export async function columnsOf(file: File | undefined, text: string): Promise<TableColumns | null> {
	if (!file) return columnsOfText(text.length > HEAD_BYTES ? text.slice(0, HEAD_BYTES) : text, text.length > HEAD_BYTES);
	let bytes = new Uint8Array(await file.slice(0, HEAD_BYTES).arrayBuffer());
	const isCut = file.size > bytes.length;
	// Ends after a line break, so that no letter of several bytes is cut in two.
	if (isCut) bytes = bytes.slice(0, bytes.lastIndexOf(10) + 1 || bytes.length);
	try {
		return columnsOfText(decodeCsv(bytes).text, isCut);
	} catch {
		// An Excel file, for example. The tool itself says what is wrong when it runs.
		return null;
	}
}

const PLACES: Record<string, RegExp[]> = {
	longitude: [/^(?:lon|lng|long|longitude)$/i, /longitude|(?:^|[^a-z])(?:lon|lng|long)(?:[^a-z]|$)/i, /^x$/i],
	latitude: [/^(?:lat|latitude)$/i, /latitude|(?:^|[^a-z])lat(?:[^a-z]|$)/i, /^y$/i],
};

/** The column to start with, or "" when none is a likely choice. `taken` are the names other fields already use. */
export function guessColumn(table: TableColumns, guess: ColumnGuess | undefined, taken: readonly string[] = [], other?: TableColumns | null): string {
	const { names, isNumber, parts, different } = table;
	const free = names.map((_, index) => index).filter((index) => !taken.includes(names[index]));
	const words = free.filter((index) => !isNumber[index]);
	const first = (list: number[]) => (list.length ? names[list[0]] : "");
	switch (guess) {
		case "longitude":
		case "latitude":
			for (const pattern of PLACES[guess]) {
				const found = free.find((index) => pattern.test(names[index].trim()));
				if (found !== undefined) return names[found];
			}
			return "";
		case "shared":
			return names.find((name) => other?.names.some((known) => sameName(known, name))) ?? names[0];
		case "number":
			return first(free.filter((index) => isNumber[index]).reverse());
		case "parts":
			return first(words.filter((index) => parts[index] >= 0.5)) || first(words) || first(free);
		case "groups": {
			const several = (words.length ? words : free).filter((index) => different[index] > 1);
			return first(several.sort((a, b) => different[a] - different[b])) || first(free);
		}
		case "text":
			return first(words) || first(free);
		default:
			return "";
	}
}

/** The names in a field that takes several: one on each line, or with commas between them. */
export function chosenNames(value: string, names: readonly string[]): string[] {
	return value
		.split(/\r?\n/)
		.flatMap((line) => (names.some((name) => sameName(name, line)) ? [line] : line.split(",")))
		.map((name) => name.trim())
		.filter(Boolean);
}

/**
 * What the field should hold for this table: the present value when the table has it, written as in the table, else a guess.
 * A list keeps the names that fit.
 */
export function fitColumn(value: string, request: ColumnRequest, table: TableColumns, taken: readonly string[] = [], other?: TableColumns | null): string {
	const known = (name: string) => table.names.find((candidate) => sameName(candidate, name));
	if (request.many) {
		const names = chosenNames(value, table.names);
		const kept = names.flatMap((name) => known(name) ?? []);
		if (kept.length === names.length) return value;
		if (kept.length) return kept.join("\n");
		return request.guess === "text" ? table.names.filter((_, index) => !table.isNumber[index]).join("\n") : "";
	}
	if (request.optional && !value.trim()) return "";
	// Two tables are joined on one key: a name that only the first one has gives way to a name they share.
	if (request.guess === "shared" && other && !other.names.some((name) => sameName(name, value))) {
		const common = guessColumn(table, "shared", taken, other);
		if (other.names.some((name) => sameName(name, common))) return common;
	}
	return known(value) ?? (request.optional ? "" : guessColumn(table, request.guess, taken, other));
}

/** Adds the name to a list field, or takes it out. */
export function toggleName(value: string, name: string, names: readonly string[]): string {
	const chosen = chosenNames(value, names);
	const rest = chosen.filter((item) => !sameName(item, name));
	return (rest.length < chosen.length ? rest : [...chosen, name]).join("\n");
}
