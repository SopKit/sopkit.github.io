/** What the CSV tools do with a table. All functions are pure and leave their input unchanged. */
import type { CsvTable } from "./table";

export interface Matching {
	ignoreCase: boolean;
	/** Ignore spaces at both ends and runs of spaces inside. */
	ignoreSpaces: boolean;
}

export function normalise(value: string, { ignoreCase, ignoreSpaces }: Matching): string {
	let out = value.normalize("NFC");
	if (ignoreSpaces) out = out.trim().replace(/\s+/g, " ");
	return ignoreCase ? out.toLocaleLowerCase("en") : out;
}

/* ------------------------------------------------------------------ */
/* Duplicates                                                          */
/* ------------------------------------------------------------------ */

export interface DedupeOptions extends Matching {
	columns: number[];
	keep: "first" | "last";
	/** Rows whose chosen cells are all empty are not duplicates of each other. */
	keepEmpty: boolean;
}

export interface DedupeResult {
	/** Indexes of rows, in file order. */
	kept: number[];
	removed: number[];
	/** Number of different keys that occurred more than once. */
	repeatedKeys: number;
	emptyKeys: number;
}

export function dedupe(rows: string[][], options: DedupeOptions): DedupeResult {
	const groups = new Map<string, number[]>();
	const kept: number[] = [];
	let emptyKeys = 0;
	for (const [i, row] of rows.entries()) {
		const cells = options.columns.map((c) => normalise(row[c], options));
		if (cells.every((cell) => cell.trim() === "")) {
			emptyKeys++;
			if (options.keepEmpty) {
				kept.push(i);
				continue;
			}
		}
		const key = JSON.stringify(cells);
		const group = groups.get(key);
		if (group) group.push(i);
		else groups.set(key, [i]);
	}
	const removed: number[] = [];
	let repeatedKeys = 0;
	for (const group of groups.values()) {
		const stays = options.keep === "first" ? 0 : group.length - 1;
		if (group.length > 1) repeatedKeys++;
		for (const [n, i] of group.entries()) (n === stays ? kept : removed).push(i);
	}
	const upward = (a: number, b: number) => a - b;
	return { kept: kept.sort(upward), removed: removed.sort(upward), repeatedKeys, emptyKeys };
}

/* ------------------------------------------------------------------ */
/* Reading numbers and dates                                           */
/* ------------------------------------------------------------------ */

export type ValueType = "number" | "number-comma" | "date-dmy" | "date-mdy" | "text";

const POINT = /^(?:\d+|\d{1,3}(?:,\d{2,3})*,\d{3})(?:\.\d*)?(?:e[+-]?\d+)?$|^\.\d+$/i;
const COMMA = /^(?:\d+|\d{1,3}(?:[. \u00a0\u202f]\d{3})+)(?:,\d*)?$/;

/** Reads "₹1,20,000", "(500)", "-3.5" or "12%", or with a decimal comma "1.234,50". Returns null for anything else. */
export function toNumber(value: string, decimalComma = false): number | null {
	let text = value.trim().replace(/\u2212/g, "-");
	const brackets = /^\((.*)\)$/.exec(text);
	if (brackets) text = brackets[1].trim();
	const sign = /^[-+]|(?<=^\p{Sc}\s?)[-+]/u.exec(text);
	if (sign) text = text.replace(sign[0], "").trim();
	text = text.replace(/^(?:\p{Sc}|Rs\.?|US\$)\s*|\s*(?:\p{Sc}|%)$/gu, "").trim();
	if (!(decimalComma ? COMMA : POINT).test(text)) return null;
	const n = Number(decimalComma ? text.replace(/[. \u00a0\u202f]/g, "").replace(",", ".") : text.replace(/,/g, ""));
	return Number.isFinite(n) ? (brackets || sign?.[0] === "-" ? -n : n) : null;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function dateValue(year: number, month: number, day: number, clock: string | undefined, half: string | undefined): number | null {
	const full = year < 100 ? year + (year < 50 ? 2000 : 1900) : year;
	const date = new Date(Date.UTC(full, month - 1, day));
	if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
	let [hour = 0, minute = 0, second = 0] = (clock ?? "").split(":").map(Number);
	if (half) hour = (hour % 12) + (/p/i.test(half) ? 12 : 0);
	return date.getTime() + ((hour * 60 + minute) * 60 + second) * 1000;
}

/** Reads ISO dates, 31/12/2026 in the given order, and dates with a month name. */
export function toDate(value: string, dayFirst: boolean): number | null {
	const text = value.trim();
	const time = String.raw`(?:[T,\s]\s*(\d{1,2}:\d{2}(?::\d{2}(?:\.\d+)?)?)\s*([ap]\.?m\.?)?)?(?:Z|\s*[+-]\d{2}:?\d{2})?$`;
	const iso = new RegExp(String.raw`^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})${time}`, "i").exec(text);
	if (iso) return dateValue(+iso[1], +iso[2], +iso[3], iso[4], iso[5]);
	const plain = new RegExp(String.raw`^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})${time}`, "i").exec(text);
	if (plain) return dateValue(+plain[3], +plain[dayFirst ? 2 : 1], +plain[dayFirst ? 1 : 2], plain[4], plain[5]);
	const named = new RegExp(String.raw`^(?:[a-z]{3,9},?\s+)?(\d{1,2})(?:st|nd|rd|th)?[-\s]([a-z]{3,9})\.?[-,\s]+(\d{4}|\d{2})${time}`, "i").exec(text);
	if (named) return dateValue(+named[3], MONTHS.indexOf(named[2].slice(0, 3).toLowerCase()) + 1, +named[1], named[4], named[5]);
	const american = new RegExp(String.raw`^(?:[a-z]{3,9},?\s+)?([a-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})${time}`, "i").exec(text);
	if (american) return dateValue(+american[3], MONTHS.indexOf(american[1].slice(0, 3).toLowerCase()) + 1, +american[2], american[4], american[5]);
	return null;
}

/** Words that stand for "no value"; one of them does not turn a column of numbers into text. */
const STAND_IN = /^(?:[-–—?]|n\/?a|#n\/a|null|none|nan)$/i;

const isFilled = (value: string) => value.trim() !== "" && !STAND_IN.test(value.trim());

function detectNumbers(values: string[], delimiter: string): "number" | "number-comma" | null {
	const filled = values.filter(isFilled);
	if (filled.length === 0) return null;
	for (const comma of delimiter === ";" ? [true, false] : [false, true]) if (filled.every((v) => toNumber(v, comma) !== null)) return comma ? "number-comma" : "number";
	return null;
}

/** Decides from all values of a column whether they are numbers, dates or text. */
export function detectType(values: string[], hints: { delimiter: string; dayFirst: boolean }): ValueType {
	const numbers = detectNumbers(values, hints.delimiter);
	if (numbers) return numbers;
	const filled = values.filter(isFilled);
	if (filled.length === 0) return "text";
	for (const dayFirst of hints.dayFirst ? [true, false] : [false, true]) if (filled.every((v) => toDate(v, dayFirst) !== null)) return dayFirst ? "date-dmy" : "date-mdy";
	return "text";
}

export function reader(type: ValueType): ((value: string) => number | null) | null {
	switch (type) {
		case "number": return (v) => toNumber(v);
		case "number-comma": return (v) => toNumber(v, true);
		case "date-dmy": return (v) => toDate(v, true);
		case "date-mdy": return (v) => toDate(v, false);
		default: return null;
	}
}

/* ------------------------------------------------------------------ */
/* Sort and filter                                                     */
/* ------------------------------------------------------------------ */

export type Condition = "contains" | "excludes" | "equals" | "differs" | "starts" | "above" | "below" | "empty" | "filled";

export function filterRows(rows: string[][], column: number, condition: Condition, wanted: string, type: ValueType): number[] {
	const all = rows.map((_, i) => i);
	const needsValue = condition !== "empty" && condition !== "filled";
	if (needsValue && wanted === "") return all;
	const target = wanted.trim().toLocaleLowerCase("en");
	const read = reader(type);
	const limit = read?.(wanted) ?? null;
	const collator = new Intl.Collator("en", { numeric: true });
	return all.filter((i) => {
		const cell = rows[i][column].trim();
		const plain = cell.toLocaleLowerCase("en");
		switch (condition) {
			case "contains": return plain.includes(target);
			case "excludes": return !plain.includes(target);
			case "starts": return plain.startsWith(target);
			case "empty": return cell === "";
			case "filled": return cell !== "";
			case "equals":
			case "differs": {
				const value = limit === null ? null : read(cell);
				return (plain === target || (value !== null && value === limit)) === (condition === "equals");
			}
			default: {
				if (cell === "") return false;
				const value = limit === null ? null : read(cell);
				if (limit !== null && value === null) return false;
				const side = value === null ? collator.compare(cell, wanted.trim()) : value - limit;
				return condition === "above" ? side > 0 : side < 0;
			}
		}
	});
}

/** Sorts row indexes. Equal rows keep their order, empty cells go last, and unreadable ones just before them. */
export function sortRows(rows: string[][], indexes: number[], column: number, type: ValueType, descending: boolean): number[] {
	const collator = new Intl.Collator(undefined, { numeric: true });
	const read = reader(type);
	const items = indexes.map((index) => {
		const cell = rows[index][column].trim();
		const value = read && cell !== "" ? read(cell) : null;
		return { index, cell, value, rank: cell === "" ? 2 : read && value === null ? 1 : 0 };
	});
	const direction = descending ? -1 : 1;
	items.sort((a, b) => {
		if (a.rank !== b.rank) return a.rank - b.rank;
		if (a.rank === 2) return 0;
		if (a.value === null) return collator.compare(a.cell, b.cell) * direction;
		if (a.value !== b.value) return (a.value - b.value) * direction;
		// Whole numbers beyond 15 digits look equal once converted, so their digits decide.
		return Math.abs(a.value) > Number.MAX_SAFE_INTEGER ? collator.compare(a.cell, b.cell) * direction * (a.value < 0 ? -1 : 1) : 0;
	});
	return items.map((item) => item.index);
}

/* ------------------------------------------------------------------ */
/* Compare two versions of a table                                     */
/* ------------------------------------------------------------------ */

export interface CompareOptions extends Matching {
	oldKey: number;
	newKey: number;
	/** Treat 5 and 5.00 as the same value. */
	numbersByValue: boolean;
}

export interface CellChange {
	key: string;
	column: string;
	before: string;
	after: string;
	newRow: number;
}

export interface CompareResult {
	changes: CellChange[];
	changedRows: number;
	/** Row indexes in the new and the old table. */
	added: number[];
	removed: number[];
	unchanged: number;
	onlyInOld: string[];
	onlyInNew: string[];
	/** Keys that occur more than once; they are paired in file order. */
	repeatedKeys: string[];
	emptyKeys: number;
}

const headerKey = (name: string) => name.trim().replace(/\s+/g, " ").toLocaleLowerCase("en");

/** Pairs columns by name. A name that occurs twice pairs first with first and second with second. */
export function pairColumns(from: string[], to: string[]): number[] {
	const waiting = new Map<string, number[]>();
	for (const [i, name] of to.entries()) {
		const key = headerKey(name);
		waiting.set(key, [...(waiting.get(key) ?? []), i]);
	}
	return from.map((name) => waiting.get(headerKey(name))?.shift() ?? -1);
}

/** 1,500 is one and a half in one country and fifteen hundred in another, so the whole column decides. */
function numberReader(table: CsvTable, column: number): (value: string) => number | null {
	const type = detectNumbers(table.rows.map((row) => row[column]), table.delimiter);
	if (type) return (value) => toNumber(value, type === "number-comma");
	return (value) => (value.includes(",") ? null : toNumber(value));
}

export function compareTables(before: CsvTable, after: CsvTable, options: CompareOptions): CompareResult {
	const pairs = before.hasHeader && after.hasHeader ? pairColumns(before.header, after.header) : before.header.map((_, i) => (i < after.header.length ? i : -1));
	const group = (table: CsvTable, column: number) => {
		const groups = new Map<string, number[]>();
		for (const [i, row] of table.rows.entries()) {
			const key = normalise(row[column], options);
			const list = groups.get(key);
			if (list) list.push(i);
			else groups.set(key, [i]);
		}
		return groups;
	};
	const old = group(before, options.oldKey);
	const next = group(after, options.newKey);
	const readers = pairs.map((match, c) => (match < 0 || !options.numbersByValue ? null : [numberReader(before, c), numberReader(after, match)]));
	const same = (a: string, b: string, c: number) => {
		if (a === b || normalise(a, options) === normalise(b, options)) return true;
		if (!readers[c]) return false;
		const [x, y] = [readers[c][0](a), readers[c][1](b)];
		return x !== null && x === y && Math.abs(x) <= Number.MAX_SAFE_INTEGER;
	};
	const result: CompareResult = { changes: [], changedRows: 0, added: [], removed: [], unchanged: 0, onlyInOld: [], onlyInNew: [], repeatedKeys: [], emptyKeys: 0 };
	const name = (table: CsvTable, i: number) => table.header[i].trim() || `Column ${i + 1}`;
	for (const [i, match] of pairs.entries()) if (match < 0) result.onlyInOld.push(name(before, i));
	for (let i = 0; i < after.header.length; i++) if (!pairs.includes(i)) result.onlyInNew.push(name(after, i));
	const repeated = new Set<string>();
	for (const [key, list] of old) {
		const matches = next.get(key) ?? [];
		if (key === "") result.emptyKeys += list.length;
		else if (list.length > 1 || matches.length > 1) repeated.add(before.rows[list[0]][options.oldKey]);
		for (const [n, i] of list.entries()) {
			const j = matches[n];
			if (j === undefined) {
				result.removed.push(i);
				continue;
			}
			const [a, b] = [before.rows[i], after.rows[j]];
			let differs = false;
			for (const [c, match] of pairs.entries()) {
				if (match < 0 || c === options.oldKey || same(a[c], b[match], c)) continue;
				differs = true;
				result.changes.push({ key: b[options.newKey], column: name(before, c), before: a[c], after: b[match], newRow: after.numbers[j] });
			}
			if (differs) result.changedRows++;
			else result.unchanged++;
		}
		for (const j of matches.slice(list.length)) result.added.push(j);
	}
	for (const [key, list] of next) {
		if (key === "") result.emptyKeys += list.length;
		if (old.has(key)) continue;
		if (key !== "" && list.length > 1) repeated.add(after.rows[list[0]][options.newKey]);
		result.added.push(...list);
	}
	result.added.sort((a, b) => a - b);
	result.removed.sort((a, b) => a - b);
	result.repeatedKeys = [...repeated];
	return result;
}

/* ------------------------------------------------------------------ */
/* Append                                                              */
/* ------------------------------------------------------------------ */

export interface AppendResult {
	header: string[];
	rows: string[][];
	/** For each table, the columns of the result it did not have. */
	missing: string[][];
}

/** Stacks tables under one header. Columns are matched by name, whatever their order. */
export function appendTables(tables: { name: string; table: CsvTable }[], sourceColumn: string): AppendResult {
	const header = [...tables[0].table.header];
	const maps: number[][] = [];
	for (const { table } of tables) {
		const map = pairColumns(table.header, header);
		for (const [i, at] of map.entries()) {
			if (at >= 0) continue;
			map[i] = header.length;
			header.push(table.header[i]);
		}
		maps.push(map);
	}
	const label = (i: number) => header[i].trim() || `Column ${i + 1}`;
	const rows: string[][] = [];
	const missing: string[][] = [];
	for (const [t, { name, table }] of tables.entries()) {
		const map = maps[t];
		const present = new Set(map);
		missing.push(header.flatMap((_, i) => (present.has(i) ? [] : [label(i)])));
		for (const row of table.rows) {
			const out = Array<string>(header.length).fill("");
			for (let c = 0; c < map.length; c++) out[map[c]] = row[c];
			if (sourceColumn) out.unshift(name);
			rows.push(out);
		}
	}
	return { header: sourceColumn ? [sourceColumn, ...header] : header, rows, missing };
}

/* ------------------------------------------------------------------ */
/* Split                                                               */
/* ------------------------------------------------------------------ */

export interface Part {
	value: string;
	fileName: string;
	rows: number[];
}

/** One part per different value, in order of first appearance, with file names that work on Windows, macOS and Linux. */
export function splitByValue(rows: string[][], column: number, matching: Matching, extension = ".csv"): Part[] {
	const groups = new Map<string, Part>();
	for (const [i, row] of rows.entries()) {
		const key = normalise(row[column], matching);
		const part = groups.get(key);
		if (part) part.rows.push(i);
		else groups.set(key, { value: row[column], fileName: "", rows: [i] });
	}
	const taken = new Set<string>();
	for (const part of groups.values()) {
		let base = [...part.value.normalize("NFC").replace(/[\u0000-\u001f<>:"/\\|?*]+/g, "-").trim()].slice(0, 80).join("").replace(/^[.\s]+|[.\s]+$/g, "");
		if (part.value.trim() === "") base = "empty";
		else if (!base || /^(con|prn|aux|nul|com\d|lpt\d)$/i.test(base)) base = `value-${base || "unnamed"}`;
		let name = base;
		for (let n = 2; taken.has(name.toLowerCase()); n++) name = `${base}-${n}`;
		taken.add(name.toLowerCase());
		part.fileName = name + extension;
	}
	return [...groups.values()];
}

/* ------------------------------------------------------------------ */
/* Missing values                                                      */
/* ------------------------------------------------------------------ */

export interface MissingResult {
	/** For each column: empty cells, and cells that only hold a stand-in such as N/A. */
	columns: { empty: number; standIn: number }[];
	/** Indexes of rows with at least one missing value. */
	incomplete: number[];
	missingCells: number;
}

export function findMissing(rows: string[][], width: number, standIns: string[]): MissingResult {
	const words = new Set(standIns.map((w) => w.trim().toLocaleLowerCase("en")).filter(Boolean));
	const columns = Array.from({ length: width }, () => ({ empty: 0, standIn: 0 }));
	const incomplete: number[] = [];
	let missingCells = 0;
	for (const [i, row] of rows.entries()) {
		let found = 0;
		for (let c = 0; c < width; c++) {
			const cell = row[c].trim();
			if (cell === "") columns[c].empty++;
			else if (words.has(cell.toLocaleLowerCase("en"))) columns[c].standIn++;
			else continue;
			found++;
		}
		if (found > 0) incomplete.push(i);
		missingCells += found;
	}
	return { columns, incomplete, missingCells };
}
