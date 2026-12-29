import { describe, expect, test } from "bun:test";
import { appendTables } from "../../src/lib/csv/operations";
import { readCsv } from "../../src/lib/csv/table";

const item = (name: string, text: string) => ({ name, table: readCsv(text) });

describe("csv-append-by-header", () => {
	const january = item("january", "date,customer,amount\n2026-01-05,Asha,0450");
	const february = item("february", "Customer,date,discount\nCarla;2026-02-02;5%".replaceAll(";", ","));

	test("matches columns by name and fills what is missing", () => {
		const result = appendTables([january, february], "");
		expect(result.header).toEqual(["date", "customer", "amount", "discount"]);
		expect(result.rows).toEqual([["2026-01-05", "Asha", "0450", ""], ["2026-02-02", "Carla", "", "5%"]]);
		expect(result.missing).toEqual([["discount"], ["amount"]]);
	});

	test("adds the file name and accepts files with different separators", () => {
		const result = appendTables([january, item("march", "customer;date\nBen;2026-03-01")], "source file");
		expect(result.header[0]).toBe("source file");
		expect(result.rows.map((row) => row.slice(0, 3))).toEqual([["january", "2026-01-05", "Asha"], ["march", "2026-03-01", "Ben"]]);
	});

	test("pairs repeated column names in order", () => {
		const result = appendTables([item("a", "x,x\n1,2"), item("b", "x,x,x\n3,4,5")], "");
		expect(result.header).toEqual(["x", "x", "x"]);
		expect(result.rows).toEqual([["1", "2", ""], ["3", "4", "5"]]);
	});

	test("stacks 100,000 rows", () => {
		const big = item("big", `id,v\n${Array.from({ length: 50_000 }, (_, i) => `${i},x`).join("\n")}`);
		expect(appendTables([big, big], "").rows.length).toBe(100_000);
	});
});
