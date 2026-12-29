import { readCsv } from "@/lib/csv/table";
import { typedColumns, typedValue } from "@/lib/csv/typed";
import { isLosslessNumber, readJson, writeJson } from "../json-doc";

export interface InsertOptions {
	table: string;
	names: string;
	/** Rows in one INSERT. 0 puts all of them into one. */
	batch: number | string;
	create: boolean;
	/** Writes an empty CSV cell as NULL. */
	nulls?: boolean;
}

function quoteName(name: string, style: string): string {
	if (style.startsWith("`")) return `\`${name.replace(/`/g, "``")}\``;
	if (style.startsWith("[")) return `[${name.replace(/\]/g, "]]")}]`;
	if (style.startsWith("name")) return name;
	return `"${name.replace(/"/g, '""')}"`;
}

type Cell = { text: string; type: "integer" | "decimal" | "boolean" | "text" | "null"; length: number };

function cell(value: unknown, style: string): Cell {
	if (value === null || value === undefined) return { text: "NULL", type: "null", length: 0 };
	if (typeof value === "number" || isLosslessNumber(value)) {
		const text = String(value);
		return { text, type: /^-?\d+$/.test(text) ? "integer" : "decimal", length: text.length };
	}
	// SQL Server has no TRUE; its bit columns take 1 and 0.
	if (typeof value === "boolean") return { text: style.startsWith("[") ? (value ? "1" : "0") : value ? "TRUE" : "FALSE", type: "boolean", length: 1 };
	const text = typeof value === "string" ? value : writeJson(value, "");
	// MySQL reads a backslash as an escape, the others do not.
	const escaped = (style.startsWith("`") ? text.replace(/\\/g, "\\\\") : text).replace(/'/g, "''");
	return { text: `${style.startsWith("[") && /[^\u0000-\u007f]/.test(text) ? "N" : ""}'${escaped}'`, type: "text", length: Array.from(text).length };
}

function columnType(cells: Cell[], style: string): string {
	const filled = cells.filter((item) => item.type !== "null");
	const only = (...types: Cell["type"][]) => filled.length > 0 && filled.every((item) => types.includes(item.type));
	const server = style.startsWith("[");
	if (only("integer")) {
		const digits = Math.max(...filled.map((item) => item.length));
		// BIGINT ends at 9,223,372,036,854,775,807, which has 19 digits.
		return digits > 18 ? `DECIMAL(${Math.min(38, digits)}, 0)` : digits > 9 ? "BIGINT" : "INTEGER";
	}
	if (only("integer", "decimal")) return filled.some((item) => /e/i.test(item.text)) ? "DOUBLE PRECISION" : `DECIMAL(${Math.min(38, Math.max(...sizes(filled)))}, ${Math.max(...filled.map((item) => item.text.split(".")[1]?.length ?? 0))})`;
	if (only("boolean")) return server ? "BIT" : "BOOLEAN";
	if (filled.length && filled.every((item) => /^'\d{4}-\d{2}-\d{2}'$/.test(item.text))) return "DATE";
	const longest = filled.reduce((most, item) => Math.max(most, item.length), 0);
	const size = [50, 100, 255, 1000, 4000].find((limit) => longest <= limit);
	return size ? `${server ? "NVARCHAR" : "VARCHAR"}(${size})` : server ? "NVARCHAR(MAX)" : "TEXT";
}

/** All digits before and after the point that a DECIMAL column needs. */
function sizes(cells: Cell[]): number[] {
	const decimals = Math.max(...cells.map((item) => item.text.split(".")[1]?.length ?? 0));
	return cells.map((item) => item.text.replace("-", "").split(".")[0].length + decimals);
}

function insertStatements(columns: string[], rows: unknown[][], { table, names, batch, create }: InsertOptions): string {
	if (!table.trim()) throw new Error("Enter a table name.");
	const cells = rows.map((row) => row.map((value) => cell(value, names)));
	const target = table.trim().split(".").map((part) => quoteName(part, names)).join(".");
	const list = columns.map((column) => quoteName(column, names));
	const size = Math.floor(Number(batch)) > 0 ? Math.floor(Number(batch)) : rows.length;
	const parts: string[] = [];
	if (create) parts.push(`CREATE TABLE ${target} (\n${list.map((name, i) => `  ${name} ${columnType(cells.map((row) => row[i]), names)}`).join(",\n")}\n);`);
	for (let start = 0; start < cells.length; start += size) {
		parts.push(`INSERT INTO ${target} (${list.join(", ")}) VALUES\n${cells.slice(start, start + size).map((row) => `  (${row.map((item) => item.text).join(", ")})`).join(",\n")};`);
	}
	return parts.join("\n\n");
}

export function jsonToSql(source: string, options: InsertOptions): string {
	const value = readJson(source);
	const rows = Array.isArray(value) ? value : [value];
	if (!rows.length) throw new Error("The list is empty.");
	const wrong = rows.findIndex((row) => row === null || typeof row !== "object" || Array.isArray(row) || isLosslessNumber(row));
	if (wrong >= 0) throw new Error(`Item ${wrong + 1} is not an object. Every row has to look like {"id": 1, "name": "Ada"}.`);
	const columns = [...new Set(rows.flatMap((row) => Object.keys(row as object)))];
	if (!columns.length) throw new Error("The objects have no fields.");
	return insertStatements(columns, rows.map((row) => columns.map((column) => (row as Record<string, unknown>)[column])), options);
}

export function csvToSql(source: string, options: InsertOptions): string {
	const table = readCsv(source);
	if (!table.rows.length) throw new Error("There is a header but no row under it.");
	const names = table.header.map((name, i) => name.trim() || `column_${i + 1}`);
	const repeated = names.find((name, i) => names.indexOf(name) !== i);
	if (repeated) throw new Error(`Two columns are called "${repeated}". A table needs different names.`);
	const types = typedColumns(table.rows, names.length);
	const rows = table.rows.map((row) => names.map((_, i) => (row[i] === "" && options.nulls !== false ? null : typedValue(row[i], types[i]))));
	return insertStatements(names, rows, options);
}

export function inClause(source: string, { type, column, unique, size }: { type: string; column: string; unique: boolean; size: number | string }): string {
	const separator = /\r?\n/.test(source.trim()) ? /\r?\n/ : /[,;\t]/;
	let values = source.split(separator).map((value) => value.trim().replace(/[,;]$/, "").trim()).filter(Boolean).map((value) => (/^(['"]).*\1$/.test(value) ? value.slice(1, -1) : value));
	if (!values.length) throw new Error("Enter some values, one on each line or with commas between them.");
	if (unique) values = [...new Set(values)];
	if (type === "Numbers") {
		const wrong = values.findIndex((value) => !/^-?\d+(?:\.\d+)?$/.test(value));
		if (wrong >= 0) throw new Error(`"${values[wrong]}" is not a number. Choose "Text in quotes" for codes and names.`);
	}
	const written = values.map((value) => (type === "Numbers" ? value : `'${value.replace(/'/g, "''")}'`));
	const limit = Math.floor(Number(size)) > 0 ? Math.floor(Number(size)) : written.length;
	const groups: string[] = [];
	for (let i = 0; i < written.length; i += limit) groups.push(`${column.trim() ? `${column.trim()} ` : ""}IN (${written.slice(i, i + limit).join(", ")})`);
	return groups.length === 1 ? groups[0] : `(${groups.join("\n OR ")})`;
}

/** One line, without comments. Text in quotes, dollar quotes and optimizer hints stay as they are. */
export function minifySql(sql: string): string {
	const parts = sql.match(/--[^\r\n]*|\/\*[\s\S]*?\*\/|\$([A-Za-z_]*)\$[\s\S]*?\$\1\$|[NnEeBbXx]?'(?:''|\\[\s\S]|[^'\\])*'|`(?:``|[^`])*`|"(?:""|[^"])*"|\[[^\]\r\n]*\]|\s+|[\w\u0080-\uffff$@#.]+|[^\s\w]/g) ?? [];
	let output = "";
	let space = false;
	for (const part of parts) {
		if (/^\s+$/.test(part) || /^--/.test(part) || (/^\/\*/.test(part) && !/^\/\*[+!]/.test(part))) {
			space = true;
			continue;
		}
		const last = output.slice(-1);
		// A space is only needed between two words, and where signs would join into another one.
		const joins = /[\w\u0080-\uffff$@#."'`\])]/.test(last) && /^[\w\u0080-\uffff$@#."'`[(*]/.test(part);
		const signs = /[-+/*<>=!|&:~%^]/.test(last) && /^[-+/*<>=!|&:~%^]/.test(part);
		const word = /[*]/.test(last) && /^[\w"'`[]/.test(part);
		const hint = part.startsWith("/*") || output.endsWith("*/");
		if (space && output && (joins || signs || word || hint)) output += " ";
		output += part;
		space = false;
	}
	return output;
}
