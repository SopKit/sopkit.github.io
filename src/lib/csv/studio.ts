/** Table state of the CSV viewer and editor. Every function returns a new table and leaves the old one for "Undo". */
import type { ChartInput, ChartKind } from "./chart";
import { dedupe, detectType, reader, sortRows } from "./operations";
import { columnLabels, type CsvStyle, type CsvTable, withHeader, writeCsv } from "./table";

export interface Sort {
	column: number;
	descending: boolean;
}

const typeOf = (table: CsvTable, column: number) => detectType(table.rows.map((row) => row[column]), { delimiter: table.delimiter, dayFirst: true });

/** Indexes of the rows that contain the search text, in the chosen order. */
export function shownRows(table: CsvTable, query: string, sort: Sort | null): number[] {
	const term = query.trim().toLocaleLowerCase("en");
	const found: number[] = [];
	for (const [index, row] of table.rows.entries()) if (!term || row.some((cell) => cell.toLocaleLowerCase("en").includes(term))) found.push(index);
	return sort && sort.column < table.header.length ? sortRows(table.rows, found, sort.column, typeOf(table, sort.column), sort.descending) : found;
}

export function setCell(table: CsvTable, row: number, column: number, value: string): CsvTable {
	return { ...table, rows: table.rows.map((cells, index) => (index === row ? cells.map((cell, position) => (position === column ? value : cell)) : cells)) };
}

export function renameColumn(table: CsvTable, column: number, name: string): CsvTable {
	return { ...table, hasHeader: true, header: table.header.map((current, index) => (index === column ? name : current)) };
}

export function removeColumn(table: CsvTable, column: number): CsvTable {
	const without = (cells: string[]) => cells.filter((_, index) => index !== column);
	return { ...table, header: without(table.header), rows: table.rows.map(without) };
}

export function addColumn(table: CsvTable, name: string): CsvTable {
	return { ...table, hasHeader: true, header: [...table.header, name], rows: table.rows.map((row) => [...row, ""]) };
}

export function removeRow(table: CsvTable, row: number): CsvTable {
	return { ...table, rows: table.rows.filter((_, index) => index !== row), numbers: table.numbers.filter((_, index) => index !== row) };
}

export function addRow(table: CsvTable): CsvTable {
	return { ...table, rows: [...table.rows, table.header.map(() => "")], numbers: [...table.numbers, (table.numbers[table.numbers.length - 1] ?? 1) + 1] };
}

/** Removes spaces around every cell, then empty rows and exact repeats. */
export function tidy(table: CsvTable): { table: CsvTable; trimmed: number; empty: number; repeated: number } {
	let trimmed = 0;
	const trim = (cell: string) => {
		const next = cell.trim();
		if (next !== cell) trimmed += 1;
		return next;
	};
	const header = table.header.map(trim);
	const rows = table.rows.map((row) => row.map(trim));
	const filled = rows.map((_, index) => index).filter((index) => rows[index].some(Boolean));
	const { kept, removed } = dedupe(filled.map((index) => rows[index]), { columns: header.map((_, index) => index), keep: "first", keepEmpty: false, ignoreCase: false, ignoreSpaces: false });
	const indexes = kept.map((index) => filled[index]);
	return { table: { ...table, header, rows: indexes.map((index) => rows[index]), numbers: indexes.map((index) => table.numbers[index]), uneven: [] }, trimmed, empty: rows.length - filled.length, repeated: removed.length };
}

export const exportCsv = (table: CsvTable, rows: number[], style: CsvStyle = table) => writeCsv(withHeader(table, rows.map((index) => table.rows[index])), style);

/** First column of plain numbers, and the first other column for its labels. */
export function chartColumns(table: CsvTable): { x: number; y: number } {
	const numeric = table.header.map((_, column) => typeOf(table, column).startsWith("number"));
	// An id column counts up; it says nothing in a chart, so the last number column is the better guess.
	const y = numeric.lastIndexOf(true);
	const x = numeric.findIndex((is, column) => !is && column !== y);
	return { x: x < 0 ? 0 : x, y: y < 0 ? table.header.length - 1 : y };
}

const MOST_BARS = 100;

export function chartInput(table: CsvTable, rows: number[], kind: ChartKind, x: number, y: number): { input: ChartInput; note: string } {
	const labels = columnLabels(table);
	const read = (column: number) => {
		// One stray word must not hide a column of numbers, so only cells with a digit decide.
		const use = reader(detectType(table.rows.map((row) => row[column]).filter((cell) => /\d/.test(cell)), { delimiter: table.delimiter, dayFirst: true }));
		if (!use) throw new Error(`The column "${labels[column]}" holds text. Choose a column of numbers.`);
		return use;
	};
	const readY = read(y);
	const readX = kind === "Scatter" ? read(x) : null;
	const points = rows.flatMap((index) => {
		const value = readY(table.rows[index][y]);
		const across = readX ? readX(table.rows[index][x]) : 0;
		return value === null || across === null ? [] : [{ value, across, label: table.rows[index][x] }];
	});
	const limit = kind === "Bar" ? MOST_BARS : 5000;
	const used = kind === "Histogram" || kind === "Pie" ? points : points.slice(0, limit);
	const left = rows.length - points.length;
	const note = [`${used.length.toLocaleString("en-US")} of ${rows.length.toLocaleString("en-US")} rows are drawn.`, left > 0 ? `Rows without a number, left out: ${left.toLocaleString("en-US")}.` : "", used.length < points.length ? `This chart shows the first ${limit}.` : ""].filter(Boolean).join(" ");
	return { input: { kind, labels: used.map((point) => point.label), values: used.map((point) => point.value), across: used.map((point) => point.across), labelName: labels[x], valueName: labels[y] }, note };
}
