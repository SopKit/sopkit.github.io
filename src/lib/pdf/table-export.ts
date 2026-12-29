/** PDF to CSV and PDF to Excel: finds the tables on the chosen pages and writes them to files. */
import type { EngineOutputItem } from "@/lib/engines/types";
import { type FoundTable, findTables, looseLines } from "./find-tables";
import { PdfFileError, pagesWord } from "./open-pdf";
import { type PdfDocument, type PdfJs, readPageText } from "./page-text";
import { type DecimalMark, findDecimalMark, type TableCell, toCells } from "./table-numbers";

export interface SheetOut {
	name: string;
	rows: string[][];
}

export interface TableJob {
	keep: "Tables only" | "All text on the page";
	/** Joins a table that goes on over the next page. */
	join: boolean;
	boundaries: number[];
}

export interface FoundSheets {
	sheets: SheetOut[];
	notes: string[];
}

const sameRow = (a: string[], b: string[]) => a.length === b.length && a.every((text, index) => text === b[index]);

/** The same columns at the same places on the next page. */
export function continues(before: FoundTable, next: FoundTable): boolean {
	if (before.columns.length !== next.columns.length) return false;
	if (sameRow(before.rows[0], next.rows[0])) return true;
	const near = next.columns.filter(({ left, right }, index) => left < before.columns[index].right && right > before.columns[index].left).length;
	return near === next.columns.length;
}

export function parseBoundaries(input: unknown): number[] {
	const text = String(input ?? "").trim();
	if (!text) return [];
	const values = text.split(/[,\s]+/).map(Number);
	if (values.length > 199 || values.some((value, index) => !Number.isFinite(value) || value <= 0 || (index > 0 && value <= values[index - 1]))) {
		throw new PdfFileError('Write the column edges as rising numbers in points, for example 90, 320, 410. One centimetre is 28.3 points.');
	}
	return values;
}

export async function readTables(document: PdfDocument, pdfjs: PdfJs, pageIndexes: number[], { keep, join, boundaries }: TableJob, progress?: (percent: number, label: string) => void): Promise<FoundSheets> {
	const sheets: (SheetOut & { table?: FoundTable; page: number })[] = [];
	const [without, scanned]: [number[], number[]] = [[], []];
	let unknown = 0;
	let repeated = 0;
	for (const [at, index] of pageIndexes.entries()) {
		progress?.((at / pageIndexes.length) * 100, `Page ${at + 1} of ${pageIndexes.length}`);
		const page = await document.getPage(index + 1);
		const text = await readPageText(page, pdfjs);
		page.cleanup();
		const number = index + 1;
		if (!text.pieces.length) {
			scanned.push(number);
			continue;
		}
		unknown += text.unknown;
		const { tables, rest } = findTables(text.pieces, text.rules, { boundaries });
		if (keep === "All text on the page") {
			const parts = [...looseLines(rest).map(({ cells, y }) => ({ y, rows: [cells] })), ...tables.map(({ rows, top }) => ({ y: top, rows }))].sort((a, b) => a.y - b.y);
			sheets.push({ name: `Page ${number}`, rows: parts.flatMap(({ rows }) => rows), page: number });
			continue;
		}
		if (!tables.length) {
			without.push(number);
			continue;
		}
		for (const [order, table] of tables.entries()) {
			const last = sheets[sheets.length - 1];
			if (join && order === 0 && last?.table && last.page === number - 1 && continues(last.table, table)) {
				const skip = sameRow(last.rows[0], table.rows[0]) ? 1 : 0;
				repeated += skip;
				last.rows.push(...table.rows.slice(skip));
				last.page = number;
				last.table = table;
				continue;
			}
			sheets.push({ name: `Page ${number}${tables.length > 1 ? ` table ${order + 1}` : ""}`, rows: table.rows, page: number, table });
		}
	}
	const list = (pages: number[]) => `${pages.length === 1 ? "page" : "pages"} ${pages.join(", ")}`;
	if (!sheets.length) {
		if (scanned.length === pageIndexes.length) throw new PdfFileError('These pages hold only pictures, as in a scan, so there is no text to put into cells. The "PDF OCR to Text" tool can read the letters, but not the columns.');
		throw new PdfFileError('No table was found on these pages. Set "Keep" to "All text on the page" to get every line, or type the column edges yourself.');
	}
	const notes = sheets.map(({ name, rows, page }) => {
		const start = Number(/\d+/.exec(name)?.[0]);
		const width = Math.max(...rows.map((row) => row.length));
		return `${name}${page > start ? ` to ${page}` : ""}: ${rows.length} ${rows.length === 1 ? "row" : "rows"}, ${width} ${width === 1 ? "column" : "columns"}`;
	});
	if (repeated) notes.push(`A heading row that was repeated on ${pagesWord(repeated)} was kept once.`);
	if (without.length) notes.push(`No table on ${list(without)}.`);
	if (scanned.length) notes.push(`Only a picture on ${list(scanned)}, so nothing could be read there.`);
	if (unknown) notes.push(`${unknown.toLocaleString("en-US")} letters have no text behind them in this PDF and show as \uFFFD.`);
	return { sheets: sheets.map(({ name, rows }) => { const width = Math.max(...rows.map((row) => row.length)); return { name, rows: rows.map((row) => [...row, ...Array<string>(width - row.length).fill("")]) }; }), notes };
}

const markOf = (choice: unknown, sheets: SheetOut[]): DecimalMark => (/^Comma/.test(String(choice)) ? "," : /^Point/.test(String(choice)) ? "." : findDecimalMark(sheets.flatMap(({ rows }) => rows.flat())));

export async function toCsvFiles(found: FoundSheets, stem: string, { plain, decimal, mark }: { plain: boolean; decimal: unknown; mark: boolean }): Promise<EngineOutputItem[]> {
	const { default: Papa } = await import("papaparse");
	const comma = markOf(decimal, found.sheets);
	const signs = new Set<string>();
	const files = found.sheets.map(({ name, rows }) => {
		const cells = plain ? toCells(rows, comma) : rows;
		const text = Papa.unparse(cells.map((row) => row.map((cell: TableCell) => {
			if (typeof cell === "string") return cell;
			if (cell.currency) signs.add(cell.currency);
			return cell.plain;
		})));
		return { name: `${stem}-${name.toLowerCase().replace(/ /g, "-")}.csv`, text, blob: new Blob([`${mark ? "\uFEFF" : ""}${text}\r\n`], { type: "text/csv;charset=utf-8" }) };
	});
	const notes = [...found.notes];
	if (signs.size) notes.push(`Currency signs were left out of the numbers: ${[...signs].join(" ")}`);
	return [{ name: "Found", text: notes.join("\n") }, ...files];
}

const XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** Column width in letters, between 6 and 60. */
const widthOf = (rows: string[][], column: number) => Math.min(60, Math.max(6, ...rows.map((row) => (row[column] ?? "").length + 2)));

export async function toWorkbook(found: FoundSheets, stem: string, { numbers, decimal }: { numbers: boolean; decimal: unknown }): Promise<EngineOutputItem[]> {
	const { default: writeWorkbook } = await import("write-excel-file/browser");
	const mark = markOf(decimal, found.sheets);
	let converted = 0;
	const sheets = found.sheets.map(({ name, rows }) => ({
		sheet: name,
		columns: rows[0].map((_, column) => ({ width: widthOf(rows, column) })),
		data: (numbers ? toCells(rows, mark) : rows).map((row) => row.map((cell: TableCell) => {
			if (typeof cell === "string") return cell ? { value: cell, type: String } : null;
			converted++;
			return { value: cell.value, type: Number, format: cell.format };
		})),
	}));
	const blob = await writeWorkbook(sheets).toBlob();
	const notes = [...found.notes];
	if (numbers) notes.push(`${converted.toLocaleString("en-US")} ${converted === 1 ? "cell was" : "cells were"} saved as numbers.`);
	return [{ name: `${stem}.xlsx`, text: notes.join("\n"), blob: blob.type === XLSX ? blob : new Blob([blob], { type: XLSX }) }];
}
