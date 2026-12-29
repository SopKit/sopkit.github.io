/** Turns a worksheet into rows of plain text, for a CSV file. */
import { builtinFormat, isoFromSerial, type Region, showValue } from "./number-format";
import type { Cell, Sheet, Workbook } from "./workbook";

export type CellText = "stored" | "shown";

function cellValue(cell: Cell, book: Workbook, mode: CellText, region: Region): string {
	const { value } = cell;
	if (value === null) return "";
	if (cell.error || typeof value === "string") return String(value);
	if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
	const id = book.styles[cell.style]?.numberFormat ?? 0;
	const code = book.formats.get(id) ?? builtinFormat(id, region);
	if (mode === "shown") return showValue(value, code, region, book.date1904).text;
	// Excel keeps 15 digits; the file can hold 0.30000000000000004 for a cell that says 0.3.
	return isoFromSerial(value, code, book.date1904) ?? String(Number(value.toPrecision(15)));
}

export interface SheetRowsOptions {
	mode: CellText;
	region: Region;
	/** Leave out rows and columns the author hid. */
	skipHidden?: boolean;
}

/** Empty rows inside the table stay, empty rows and columns at the end go. */
export function sheetRows(sheet: Sheet, book: Workbook, { mode, region, skipHidden = false }: SheetRowsOptions): string[][] {
	const hidden = (column: number) => skipHidden && sheet.columns.some((range) => range.hidden && column >= range.first && column <= range.last);
	const rows: string[][] = [];
	let width = 0;
	let next = 0;
	for (const row of sheet.rows) {
		if (skipHidden && row.hidden) {
			next = row.index + 1;
			continue;
		}
		const cells: string[] = [];
		for (const cell of row.cells) {
			const text = cellValue(cell, book, mode, region);
			if (text !== "") cells[cell.column] = text;
		}
		if (!cells.length) continue;
		// Rows without any value are not stored in the file, so put them back.
		for (; next < row.index && rows.length > 0; next++) rows.push([]);
		next = row.index + 1;
		rows.push(Array.from(cells, (cell) => cell ?? ""));
		width = Math.max(width, cells.length);
	}
	const kept = Array.from({ length: width }, (_, column) => column).filter((column) => !hidden(column));
	return rows.map((row) => kept.map((column) => row[column] ?? ""));
}
