/**
 * Decides which columns of a table can become real numbers or true/false in
 * JSON, YAML or Excel. A column changes only when every filled cell fits, so
 * postcodes, phone numbers and long account numbers stay as they are.
 */
import { LosslessNumber } from "lossless-json";

export type TypedColumn = "number" | "boolean" | "text";

const PLAIN_NUMBER = /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/;
const digits = (cell: string) => cell.replace(/[-.]/g, "").replace(/^0+/, "").length;

export function typedColumns(rows: string[][], width: number): TypedColumn[] {
	return Array.from({ length: width }, (_, column) => {
		let filled = false;
		let numbers = true;
		let booleans = true;
		for (const row of rows) {
			const cell = row[column];
			if (cell === "") continue;
			filled = true;
			if (numbers && !(PLAIN_NUMBER.test(cell) && digits(cell) <= 15)) numbers = false;
			if (booleans && !/^(?:true|false)$/i.test(cell)) booleans = false;
			if (!numbers && !booleans) return "text";
		}
		if (!filled) return "text";
		return numbers ? "number" : "boolean";
	});
}

export type TypedValue = string | number | boolean | null | LosslessNumber;

/** An empty cell in a number or true/false column is null, in a text column it is empty text. */
export function typedValue(cell: string, type: TypedColumn): TypedValue {
	if (type === "text") return cell;
	if (cell === "") return null;
	if (type === "boolean") return cell.toLowerCase() === "true";
	const value = Number(cell);
	return String(value) === cell ? value : new LosslessNumber(cell);
}

/** Rows as objects keyed by column name. Names that repeat get a number, empty names become "column_3". */
export function toObjects(header: string[], rows: string[][], typed: boolean): Record<string, TypedValue>[] {
	const names = uniqueNames(header);
	const types = typed ? typedColumns(rows, header.length) : null;
	return rows.map((row) => Object.fromEntries(names.map((name, column) => [name, types ? typedValue(row[column], types[column]) : row[column]])));
}

export function uniqueNames(header: string[]): string[] {
	const used = new Set<string>();
	return header.map((raw, column) => {
		const base = raw.trim() || `column_${column + 1}`;
		let name = base;
		for (let count = 2; used.has(name); count++) name = `${base}_${count}`;
		used.add(name);
		return name;
	});
}
