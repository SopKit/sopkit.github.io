/** Describes every column of a table: kind of values, gaps, spread and frequent values. */
import { show } from "@/lib/calculators/descriptive-stats";
import { type NumberSummary, summarise } from "./number-summary";
import { detectType, reader } from "./operations";
import { columnLabels, type CsvTable, DELIMITER_NAMES } from "./table";

export type ColumnKind = "numbers" | "dates" | "yes or no" | "codes" | "text" | "empty";

export interface ColumnProfile {
	name: string;
	kind: ColumnKind;
	filled: number;
	empty: number;
	unique: number;
	/** Most frequent values with their count. */
	common: [string, number][];
	numbers: NumberSummary | null;
	/** Filled cells of a number or date column that hold neither, such as n/a. */
	unread: string[];
	/** First and last day of a date column, as YYYY-MM-DD. */
	days: [string, string] | null;
	/** Shortest and longest text, in characters. */
	lengths: [number, number];
}

const YES_NO = /^(?:yes|no|true|false|y|n)$/i;
const day = (time: number) => new Date(time).toISOString().slice(0, 10);

export function profileColumns(table: CsvTable, dayFirst = false): ColumnProfile[] {
	return columnLabels(table).map((name, column) => {
		const cells = table.rows.map((row) => row[column].trim());
		const present = cells.filter((cell) => cell !== "");
		const counts = new Map<string, number>();
		let shortest = Number.POSITIVE_INFINITY;
		let longest = 0;
		for (const cell of present) {
			counts.set(cell, (counts.get(cell) ?? 0) + 1);
			const length = Array.from(cell).length;
			shortest = Math.min(shortest, length);
			longest = Math.max(longest, length);
		}
		const type = detectType(present, { delimiter: table.delimiter, dayFirst });
		const read = reader(type);
		const values = read ? present.map(read).filter((value): value is number => value !== null) : [];
		const unread = read ? present.filter((cell) => read(cell) === null) : [];
		const coded = type.startsWith("number") && present.some((cell) => /^0\d/.test(cell) || /^\d{16,}$/.test(cell));
		let kind: ColumnKind = "text";
		if (!present.length) kind = "empty";
		else if (coded) kind = "codes";
		else if (type.startsWith("number")) kind = "numbers";
		else if (type.startsWith("date")) kind = "dates";
		else if (present.every((cell) => YES_NO.test(cell))) kind = "yes or no";
		const first = values.reduce((a, b) => Math.min(a, b), Number.POSITIVE_INFINITY);
		const last = values.reduce((a, b) => Math.max(a, b), Number.NEGATIVE_INFINITY);
		return {
			name,
			kind,
			filled: present.length,
			empty: cells.length - present.length,
			unique: counts.size,
			common: [...counts].sort((a, b) => b[1] - a[1]).slice(0, 5),
			numbers: kind === "numbers" && values.length ? summarise(values) : null,
			unread: kind === "numbers" || kind === "dates" ? unread : [],
			days: kind === "dates" && values.length ? [day(first), day(last)] : null,
			lengths: present.length ? [shortest, longest] : [0, 0],
		};
	});
}

const plural = (count: number, word: string) => `${count.toLocaleString("en-US")} ${word}${count === 1 ? "" : "s"}`;
const clip = (value: string) => (Array.from(value).length > 40 ? `${Array.from(value).slice(0, 40).join("")}…` : value);

export function tableSummary(table: CsvTable): string {
	return [
		`${plural(table.rows.length, "row")}, ${plural(table.header.length, "column")}`,
		`Separated by ${DELIMITER_NAMES[table.delimiter] ?? `"${table.delimiter}"`}, ${table.encoding}`,
		...(table.uneven.length ? [`Rows with a different number of cells: ${table.uneven.slice(0, 20).join(", ")}${table.uneven.length > 20 ? ` and ${table.uneven.length - 20} more` : ""}`] : []),
		...(table.blankLines ? [`Empty lines skipped: ${table.blankLines}`] : []),
	].join("\n");
}

export function describeColumn(column: ColumnProfile): string {
	const lines = [
		`Kind: ${column.kind === "codes" ? "codes, not numbers (leading zeros or more than 15 digits)" : column.kind}`,
		`Filled: ${column.filled}, empty: ${column.empty}, different values: ${column.unique}`,
	];
	const n = column.numbers;
	if (n) {
		lines.push(
			`Smallest: ${show(n.min)}, largest: ${show(n.max)}, sum: ${show(n.sum)}`,
			`Mean: ${show(n.mean)}, median: ${show(n.median)}, quarter marks: ${show(n.q1)} and ${show(n.q3)}`,
			...(n.sampleDeviation === null ? [] : [`Standard deviation (sample): ${show(n.sampleDeviation, 6)}`]),
			n.outliers.length ? `Possible outliers: ${n.outliers.slice(0, 10).map((value) => show(value)).join(", ")}${n.outliers.length > 10 ? ` and ${n.outliers.length - 10} more` : ""}` : "No value lies far outside the rest",
		);
	}
	if (column.unread.length) {
		const different = [...new Set(column.unread)];
		lines.push(`Filled, but not ${column.kind === "dates" ? "a date" : "a number"}: ${column.unread.length} (${different.slice(0, 5).map(clip).join(", ")}${different.length > 5 ? ", …" : ""})`);
	}
	if (column.days) lines.push(`From ${column.days[0]} to ${column.days[1]}`);
	if (column.kind === "text") lines.push(`Length: ${column.lengths[0]} to ${column.lengths[1]} characters`);
	if (column.filled) {
		lines.push(
			column.common[0][1] > 1
				? `Most frequent: ${column.common.filter(([, times]) => times > 1).map(([value, times]) => `${clip(value)} (${times})`).join(", ")}`
				: "Every value occurs once",
		);
	}
	return lines.join("\n");
}

/** One line per column, for a spreadsheet. */
export function profileRows(columns: ColumnProfile[]): string[][] {
	const cell = (value: number | null | undefined) => (value === null || value === undefined ? "" : String(value));
	return [
		["column", "kind", "filled", "empty", "different", "min", "max", "mean", "median", "std_dev_sample", "most_frequent"],
		...columns.map((column) => [
			column.name,
			column.kind,
			String(column.filled),
			String(column.empty),
			String(column.unique),
			column.days?.[0] ?? cell(column.numbers?.min),
			column.days?.[1] ?? cell(column.numbers?.max),
			cell(column.numbers?.mean),
			cell(column.numbers?.median),
			cell(column.numbers?.sampleDeviation),
			column.common[0]?.[1] > 1 ? column.common[0][0] : "",
		]),
	];
}
