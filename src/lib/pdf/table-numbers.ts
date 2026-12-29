/** Turns numbers printed in a table into real numbers, without touching codes, dates and account numbers. */

export type DecimalMark = "." | ",";

export interface NumberCell {
	value: number;
	/** Excel number format that shows the value the way the PDF printed it. */
	format: string;
	/** The number with a point and no separators, for a CSV file. */
	plain: string;
	currency: string;
}

export type TableCell = string | NumberCell;

const CURRENCY = /^(?:₹|Rs\.?|INR|US\$|\$|USD|€|EUR|£|GBP|¥|JPY)\s?|\s?(?:₹|€|EUR|£|USD|INR|kr|zł)$/i;

const point = /^(?:\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})*,\d{3}|\d{1,3}(?:[ '’]\d{3})+|\d+)?(?:\.(\d+))?$/;
const comma = /^(?:\d{1,3}(?:\.\d{3})+|\d{1,3}(?:[ '’]\d{3})+|\d+)?(?:,(\d+))?$/;

/** Reads one printed number, or returns null when the text is something else. */
export function parseNumber(text: string, mark: DecimalMark = "."): NumberCell | null {
	let rest = text.replace(/[\u00a0\u202f\u2009]/g, " ").replace(/[\u2212\u2012\u2013]/g, "-").trim();
	if (!/\d/.test(rest)) return null;
	let negative = false;
	const brackets = /^\((.*)\)$/.exec(rest);
	if (brackets) {
		negative = true;
		rest = brackets[1].trim();
	}
	const takeSign = () => {
		const sign = /^([-+])\s?|\s?(-)$/.exec(rest);
		if (!sign || negative) return;
		negative = (sign[1] ?? sign[2]) === "-";
		rest = rest.replace(sign[0], "").trim();
	};
	takeSign();
	let currency = "";
	const money = CURRENCY.exec(rest);
	if (money) {
		currency = money[0].trim();
		rest = (money.index ? rest.slice(0, money.index) : rest.slice(money[0].length)).trim();
		takeSign();
	}
	const percent = /\s?%$/.test(rest);
	if (percent) rest = rest.replace(/\s?%$/, "");
	const match = (mark === "." ? point : comma).exec(rest);
	if (!match || !/\d/.test(rest)) return null;
	const decimals = match[1] ?? "";
	const whole = (decimals ? rest.slice(0, -decimals.length - 1) : rest).replace(/\D/g, "");
	// 007 and 0412 are codes. Excel keeps only 15 digits, so card and account numbers stay text too.
	if ((whole.length > 1 && whole.startsWith("0")) || whole.length + decimals.length > 15) return null;
	const digits = `${whole || "0"}${decimals ? `.${decimals}` : ""}`;
	const sign = negative && Number(digits) !== 0 ? "-" : "";
	const zeros = decimals ? `.${"0".repeat(decimals.length)}` : "";
	const grouped = !/^\d*$/.test(decimals ? rest.slice(0, -decimals.length - 1) : rest);
	const base = `${grouped ? "#,##0" : "0"}${zeros}${percent ? "%" : ""}`;
	const shown = currency ? `"${currency}"${/^[A-Za-z]/.test(currency) ? " " : ""}${base}` : base;
	return {
		value: percent ? Number(`${sign}${digits}e-2`) : Number(`${sign}${digits}`),
		format: brackets ? `${shown};(${shown})` : shown,
		plain: percent ? `${sign}${digits}%` : `${sign}${digits}`,
		currency,
	};
}

/** Whether the numbers of a document use a point or a comma before the decimals. */
export function findDecimalMark(cells: Iterable<string>): DecimalMark {
	let points = 0;
	let commas = 0;
	for (const text of cells) {
		if (/(?:^|[^\d.,])(?:\d{1,3}(?:[,' ]\d{2,3})*|\d+)\.\d{1,2}(?=$|[^\d.,])/.test(text)) points++;
		if (/(?:^|[^\d.,])(?:\d{1,3}(?:[.' ]\d{3})*|\d+),\d{1,2}(?=$|[^\d.,])/.test(text)) commas++;
	}
	return commas > points ? "," : ".";
}

/** Whole-number codes such as 007 mark their column as text, so 0412 and 1190 are treated alike. */
export function toCells(rows: string[][], mark: DecimalMark): TableCell[][] {
	const codes = new Set<number>();
	for (const row of rows) for (const [column, text] of row.entries()) if (/^0\d+$/.test(text.trim())) codes.add(column);
	// (3) can be a loss of three or a footnote. It is a number only between other numbers.
	const isNote = (text: string) => /^\(\d{1,2}\)$/.test(text.trim());
	const amounts = new Set<number>();
	for (const row of rows) for (const [column, text] of row.entries()) if (!isNote(text) && parseNumber(text, mark)) amounts.add(column);
	return rows.map((row) =>
		row.map((text, column) => {
			if (codes.has(column) && /^\d+$/.test(text.trim())) return text;
			if (isNote(text) && !amounts.has(column)) return text;
			return parseNumber(text, mark) ?? text;
		}),
	);
}
