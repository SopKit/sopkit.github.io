import { describe, expect, test } from "bun:test";
import { findMissing } from "../../src/lib/csv/operations";
import { readCsv } from "../../src/lib/csv/table";

const words = ["N/A", " NA", "NULL", "None", "-", ""];

describe("csv-missing", () => {
	test("counts empty cells and stand-ins apart, and never counts zero", () => {
		const table = readCsv("id,email,phone,age\n001,a@example.com,,34\n002, ,n/a,29\n003,c@example.com,555,-\n004,d@example.com,555,0\n005,,,\n");
		const result = findMissing(table.rows, 4, words);
		expect(result.columns).toEqual([{ empty: 0, standIn: 0 }, { empty: 2, standIn: 0 }, { empty: 2, standIn: 1 }, { empty: 1, standIn: 1 }]);
		expect(result.incomplete).toEqual([0, 1, 2, 4]);
		expect(result.missingCells).toBe(7);
	});

	test("counts cells that a short row leaves out, and rows of separators only", () => {
		const table = readCsv("a,b,c\n1\n,,\n1,2,3");
		expect(findMissing(table.rows, 3, []).columns.map((c) => c.empty)).toEqual([1, 2, 2]);
	});

	test("only matches whole cells", () => {
		expect(findMissing([["Nancy"], ["-5"], ["NA"]], 1, words).missingCells).toBe(1);
		expect(findMissing([["N/A"]], 1, []).missingCells).toBe(0);
	});
});
