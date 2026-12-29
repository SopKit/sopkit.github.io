/** A grid of cells as a Markdown table, and tables from a spreadsheet, a CSV text or Markdown as a grid. */
import { readCsv, withHeader } from "@/lib/csv/table";

export type Align = "left" | "center" | "right";
export interface Grid {
	/** The first row holds the column names. */
	cells: string[][];
	align: Align[];
}

/** A pipe ends a cell and a line break ends the row, so both need another form. */
const cell = (text = "") => text.trim().replace(/\\?\|/g, "\\|").replace(/\r\n?|\n/g, "<br>");

/** Columns that a letter takes in a fixed-width font: none for combining marks, two for Chinese, Japanese, Korean and emoji. */
function width(text: string): number {
	let sum = 0;
	for (const sign of text) sum += /[\p{Mn}\p{Me}\u200d\ufe0f]/u.test(sign) ? 0 : /[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6]|\p{Extended_Pictographic}/u.test(sign) && sign > "\u00ff" ? 2 : 1;
	return sum;
}

export function writeTable({ cells, align }: Grid, even = true): string {
	const names = cells[0] ?? [];
	const rows = cells.map((row) => names.map((_, column) => cell(row[column])));
	const widths = names.map((_, column) => (even ? Math.max(3, ...rows.map((row) => width(row[column]))) : 0));
	const pad = (text: string, column: number) => {
		const free = Math.max(0, widths[column] - width(text));
		const before = align[column] === "right" ? free : align[column] === "center" ? Math.floor(free / 2) : 0;
		return " ".repeat(before) + text + " ".repeat(free - before);
	};
	const line = (row: string[]) => `| ${row.map(pad).join(" | ")} |`;
	const rule = names.map((_, column) => {
		const [left, right] = [align[column] !== "right", align[column] !== "left"];
		return `${left ? ":" : ""}${"-".repeat(Math.max(widths[column] - Number(left) - Number(right), left && right ? 1 : 2))}${right ? ":" : ""}`;
	});
	return [line(rows[0] ?? []), `| ${rule.join(" | ")} |`, ...rows.slice(1).map(line)].join("\n");
}

const RULE = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/;
const split = (line: string) =>
	(line.trim().replace(/^\|/, "").replace(/\\\|/g, "\u0000").replace(/\|$/, "").split("|")).map((part) => part.replace(/\u0000/g, "|").trim());

/** Cells copied from a spreadsheet always use tabs; with `sheet` a comma in a single column does not split it. */
export function readTable(text: string, sheet = false): Grid {
	const lines = text.trim().split(/\r\n?|\n/).filter((line) => line.trim());
	if (!lines.length) throw new Error("Paste a table first.");
	if (lines.length > 1 && lines[0].includes("|") && RULE.test(lines[1])) {
		const names = split(lines[0]);
		const align = split(lines[1]).map((rule): Align => (/^:.*:$/.test(rule) ? "center" : rule.endsWith(":") ? "right" : "left"));
		return { cells: [names, ...lines.slice(2).map((line) => names.map((_, i) => split(line)[i] ?? ""))], align: names.map((_, i) => align[i] ?? "left") };
	}
	const table = readCsv(text, { hasHeader: true, ...(sheet || text.includes("\t") ? { delimiter: "\t" } : {}) });
	const rows = withHeader(table, table.rows);
	const columns = Math.max(...rows.map((row) => row.length));
	return { cells: rows.map((row) => Array.from({ length: columns }, (_, i) => (row[i] ?? "").trim().replace(/\r\n?|\n/g, "<br>"))), align: Array.from({ length: columns }, (): Align => "left") };
}

/** Writes a pasted block into the grid from one cell on; the grid grows when the block needs more room. */
export function placeBlock(grid: Grid, block: string[][], row: number, column: number): Grid {
	const columns = Math.max(grid.align.length, column + Math.max(...block.map((line) => line.length)));
	const cells = Array.from({ length: Math.max(grid.cells.length, row + block.length) }, (_, r) =>
		Array.from({ length: columns }, (_, c) => block[r - row]?.[c - column] ?? grid.cells[r]?.[c] ?? (r === 0 ? `Column ${c + 1}` : "")),
	);
	return { cells, align: Array.from({ length: columns }, (_, c) => grid.align[c] ?? "left") };
}
