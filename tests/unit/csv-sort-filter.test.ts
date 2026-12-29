import { describe, expect, test } from "bun:test";
import { detectType, filterRows, sortRows, toDate, toNumber } from "../../src/lib/csv/operations";

const comma = { delimiter: ",", dayFirst: true };
function sorted(values: string[], descending = false, hints = comma) {
	const rows = values.map((v) => [v]);
	const type = detectType(values, hints);
	return sortRows(rows, rows.map((_, i) => i), 0, type, descending).map((i) => values[i]);
}

describe("csv-sort-filter", () => {
	test("reads numbers the way people write them", () => {
		expect(["-20", "1,200", "0.25", "(500)", "₹1,20,000", "$ 9.50", "-$3", "$-3", "12%", "\u22124", "1e3", "007"].map((v) => toNumber(v))).toEqual([-20, 1200, 0.25, -500, 120000, 9.5, -3, -3, 12, -4, 1000, 7]);
		expect(["1.234,50", "0,5", "12 500", "-3"].map((v) => toNumber(v, true))).toEqual([1234.5, 0.5, 12500, -3]);
		expect(["", "12a", "1,2,3", "1.2.3", "2026-01-02", "-", "5 kg"].map((v) => toNumber(v))).toEqual(Array(7).fill(null));
	});

	test("reads dates and rejects impossible ones", () => {
		const day = (y: number, m: number, d: number, h = 0, min = 0) => Date.UTC(y, m - 1, d, h, min);
		expect(toDate("2026-03-04", true)).toBe(day(2026, 3, 4));
		expect(toDate("04/03/2026", true)).toBe(day(2026, 3, 4));
		expect(toDate("04/03/2026", false)).toBe(day(2026, 4, 3));
		expect(toDate("4 Mar 2026", true)).toBe(day(2026, 3, 4));
		expect(toDate("March 4, 2026", true)).toBe(day(2026, 3, 4));
		expect(toDate("2026-03-04T14:30", true)).toBe(day(2026, 3, 4, 14, 30));
		expect(toDate("3/4/26 2:30 PM", false)).toBe(day(2026, 3, 4, 14, 30));
		expect([toDate("31/02/2026", true), toDate("13/13/2026", true), toDate("12", true), toDate("4 Foo 2026", true)]).toEqual([null, null, null, null]);
	});

	test("sorts negatives, decimals and thousands by value", () => {
		expect(sorted(["-5", "0.3", "1,200", "300", "-20", "0.25", ""])).toEqual(["-20", "-5", "0.25", "0.3", "300", "1,200", ""]);
		expect(sorted(["-5", "", "1,200", "300"], true)).toEqual(["1,200", "300", "-5", ""]);
		expect(sorted(["1,5", "1,25", "10,0"], false, { delimiter: ";", dayFirst: true })).toEqual(["1,25", "1,5", "10,0"]);
	});

	test("a placeholder does not turn numbers into text and sorts after them", () => {
		expect(sorted(["10", "N/A", "9", "", "-", "100"])).toEqual(["9", "10", "100", "-", "N/A", ""]);
		expect(detectType(["10", "9 kg"], comma)).toBe("text");
	});

	test("sorts dates by calendar, using a value above 12 to find the order", () => {
		expect(sorted(["31/01/2026", "02/03/2025", "15/02/2026"])).toEqual(["02/03/2025", "31/01/2026", "15/02/2026"]);
		// Only month-first fits 01/31, whatever the visitor's own order is.
		expect(detectType(["01/31/2026", "02/03/2026"], comma)).toBe("date-mdy");
		expect(detectType(["01/02/2026"], { delimiter: ",", dayFirst: false })).toBe("date-mdy");
	});

	test("sorts text naturally, keeps ties in file order and compares long digits exactly", () => {
		expect(sorted(["Item 10", "item 9", "Émile", "Zoe", "adam"])).toEqual(["adam", "Émile", "item 9", "Item 10", "Zoe"]);
		expect(sorted(["12345678901234567891", "12345678901234567890"])).toEqual(["12345678901234567890", "12345678901234567891"]);
		const rows = [["b", "1"], ["a", "2"], ["b", "3"], ["a", "4"]];
		expect(sortRows(rows, [0, 1, 2, 3], 0, "text", true).map((i) => rows[i][1])).toEqual(["1", "3", "2", "4"]);
	});

	test("filters by text, number and date", () => {
		const rows = [["Bolt M8", "-20", "2026-03-04"], ["Washer", "1,200", "2025-11-30"], ["bolt M10", "", "2026-01-15"]];
		expect(filterRows(rows, 0, "contains", "BOLT", "text")).toEqual([0, 2]);
		expect(filterRows(rows, 0, "excludes", "bolt", "text")).toEqual([1]);
		expect(filterRows(rows, 0, "starts", "wash", "text")).toEqual([1]);
		expect(filterRows(rows, 1, "above", "100", "number")).toEqual([1]);
		expect(filterRows(rows, 1, "below", "100", "number")).toEqual([0]);
		expect(filterRows(rows, 1, "equals", "1200", "number")).toEqual([1]);
		expect(filterRows(rows, 1, "differs", "1200", "number")).toEqual([0, 2]);
		expect(filterRows(rows, 1, "empty", "", "number")).toEqual([2]);
		expect(filterRows(rows, 1, "filled", "", "number")).toEqual([0, 1]);
		expect(filterRows(rows, 2, "above", "2025-12-31", "date-dmy")).toEqual([0, 2]);
		expect(filterRows(rows, 0, "contains", "", "text")).toEqual([0, 1, 2]);
	});
});
