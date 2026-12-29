import { describe, expect, test } from "bun:test";
import { compareTables } from "../../src/lib/csv/operations";
import { readCsv } from "../../src/lib/csv/table";

const options = { oldKey: 0, newKey: 0, ignoreCase: false, ignoreSpaces: true, numbersByValue: true };

describe("csv-compare-by-key", () => {
	const before = readCsv("sku,item,price,stock\n0017,Desk lamp,24.50,12\n0018,Bookend,9.00,40\n0019,Wall clock,31.00,5\n");
	const after = readCsv("item,sku,stock,price\nDesk lamp,0017,12,26.00\nBookend,0018,38,9\nCoat hook,0020,15,6.75\n");

	test("finds changed cells whatever the order of rows and columns", () => {
		const result = compareTables(before, after, { ...options, newKey: 1 });
		expect(result.changes).toEqual([
			{ key: "0017", column: "price", before: "24.50", after: "26.00", newRow: 2 },
			{ key: "0018", column: "stock", before: "40", after: "38", newRow: 3 },
		]);
		expect([result.changedRows, result.added, result.removed, result.unchanged]).toEqual([2, [2], [2], 0]);
	});

	test("compares written forms when numbers are not compared by value", () => {
		expect(compareTables(before, after, { ...options, newKey: 1, numbersByValue: false }).changes.map((c) => [c.before, c.after])).toEqual([["24.50", "26.00"], ["9.00", "9"], ["40", "38"]]);
	});

	test("reads decimal commas by the look of the whole column", () => {
		const german = readCsv("id;price\n1;1,500\n2;2,75\n3;1.200,00");
		expect(compareTables(german, readCsv("id,price\n1,1.5\n2,2.75\n3,1200"), options).changes).toEqual([]);
		expect(compareTables(german, readCsv("id,price\n1,1500\n2,2.75\n3,1200"), options).changes.map((c) => c.key)).toEqual(["1"]);
		expect(compareTables(readCsv("id,v\n1,9\n2,n/a\n3,big"), readCsv("id,v\n1,9.0\n2,n/a\n3,big"), options).changes).toEqual([]);
	});

	test("keeps keys with leading zeros apart and long numbers exact", () => {
		const a = readCsv("id,account\n007,12345678901234567890\n7,1");
		const b = readCsv("id,account\n007,12345678901234567891\n7,1");
		expect(compareTables(a, b, options).changes).toEqual([{ key: "007", column: "account", before: "12345678901234567890", after: "12345678901234567891", newRow: 2 }]);
	});

	test("pairs repeated and empty keys in file order and reports them", () => {
		const result = compareTables(readCsv("k,v\na,1\na,2\n,3"), readCsv("k,v\na,1\na,5\na,6\n,3"), options);
		expect(result.changes.map((c) => [c.before, c.after])).toEqual([["2", "5"]]);
		expect(result.added).toEqual([2]);
		expect(result.repeatedKeys).toEqual(["a"]);
		expect(result.emptyKeys).toBe(2);
	});

	test("lists columns that only one file has", () => {
		const result = compareTables(readCsv("id,a,old\n1,x,y"), readCsv("ID,A,new\n1,x,z"), options);
		expect([result.onlyInOld, result.onlyInNew, result.changes, result.unchanged]).toEqual([["old"], ["new"], [], 1]);
	});
});
