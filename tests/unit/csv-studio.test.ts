import { describe, expect, test } from "bun:test";
import { addColumn, addRow, chartColumns, chartInput, exportCsv, removeColumn, removeRow, renameColumn, setCell, shownRows, tidy } from "@/lib/csv/studio";
import { readCsv } from "@/lib/csv/table";

const all = (table: { rows: unknown[] }) => table.rows.map((_, index) => index);
const WEATHER = "city,temp,phone\nOslo,-5,+911234567890\nLima,1.5,0044\nPune,-10,=1+1\nRome,12,\nKyiv,,-3";

describe("csv studio", () => {
	test("sorts numbers by value, with empty cells last both ways", () => {
		const table = readCsv(WEATHER);
		const names = (descending: boolean) => shownRows(table, "", { column: 1, descending }).map((index) => table.rows[index][0]);
		expect(names(false)).toEqual(["Pune", "Oslo", "Lima", "Rome", "Kyiv"]);
		expect(names(true)).toEqual(["Rome", "Lima", "Oslo", "Pune", "Kyiv"]);
	});

	test("exports every value as it was", () => {
		expect(exportCsv(readCsv(WEATHER), all(readCsv(WEATHER)))).toBe(`${WEATHER}\n`);
	});

	test("keeps separator, line ends and quoted cells", () => {
		const text = 'name;note\r\n"a;b";"say ""hi"""\r\nc;"two\nlines"\r\n';
		const table = readCsv(text);
		expect(exportCsv(table, all(table))).toBe(text);
		expect(exportCsv(table, [0], { delimiter: "\t", newline: "\n", bom: false })).toBe('name\tnote\na;b\t"say ""hi"""\n');
	});

	test("finds text in any column, without regard to case", () => {
		expect(shownRows(readCsv(WEATHER), " OSLO ", null)).toEqual([0]);
		expect(shownRows(readCsv(WEATHER), "=1", null)).toEqual([2]);
	});

	test("edits a copy and leaves the table before it", () => {
		const table = readCsv("a,b\n1,2");
		const next = removeColumn(renameColumn(addColumn(addRow(setCell(table, 0, 1, "x")), "c"), 2, "note"), 0);
		expect(exportCsv(next, all(next))).toBe("b,note\nx,\n,\n");
		expect(table.rows).toEqual([["1", "2"]]);
		expect(removeRow(table, 0).rows).toEqual([]);
	});

	test("counts what tidying removes", () => {
		const { table, trimmed, empty, repeated } = tidy(readCsv("a, b\n1, x\n1,x\n , \n2,X"));
		expect(table.rows).toEqual([["1", "x"], ["2", "X"]]);
		expect([trimmed, empty, repeated]).toEqual([4, 1, 1]);
	});

	test("picks a number column for the chart and leaves out cells without a number", () => {
		const table = readCsv("id,name,quantity\n1,Ada,12\n2,Lin,n/a\n3,Mo,21");
		expect(chartColumns(table)).toEqual({ x: 1, y: 2 });
		const { input, note } = chartInput(table, all(table), "Bar", 1, 2);
		expect(input.values).toEqual([12, 21]);
		expect(note).toBe("2 of 3 rows are drawn. Rows without a number, left out: 1.");
		expect(() => chartInput(table, all(table), "Bar", 0, 1)).toThrow('"name" holds text');
	});
});
