import { describe, expect, test } from "bun:test";
import { dedupe } from "../../src/lib/csv/operations";
import { columnLabels, decodeCsv, readCsv, withHeader, writeCsv } from "../../src/lib/csv/table";

const bytes = (text: string) => new TextEncoder().encode(text);
const loose = { ignoreCase: true, ignoreSpaces: true };

describe("reading CSV", () => {
	test("keeps leading zeros, long numbers, quoted commas and quoted line breaks", () => {
		// The quoted cells are the examples of RFC 4180, section 2, rules 6 and 7.
		const table = readCsv('id,card,note\r\n00417,12345678901234567890,"b\r\nbb"\r\n00031,1.10,"a,b ""c"""\r\n');
		expect(table.rows).toEqual([["00417", "12345678901234567890", "b\r\nbb"], ["00031", "1.10", 'a,b "c"']]);
		expect(writeCsv(withHeader(table, table.rows), table)).toBe('id,card,note\r\n00417,12345678901234567890,"b\r\nbb"\r\n00031,1.10,"a,b ""c"""\r\n');
	});

	test("detects semicolons and tabs and writes the same separator back", () => {
		const semicolon = readCsv("name;price\nAnna;1,50\nBen;2,75\n");
		expect(semicolon.delimiter).toBe(";");
		expect(semicolon.rows[0]).toEqual(["Anna", "1,50"]);
		expect(writeCsv(withHeader(semicolon, semicolon.rows), semicolon)).toBe("name;price\nAnna;1,50\nBen;2,75\n");
		expect(readCsv("a\tb\n1\t2, 3\n").rows).toEqual([["1", "2, 3"]]);
		expect(readCsv("a|b\n1|2").delimiter).toBe("|");
		expect(readCsv("name,places\nAnn,x;y\nBen,x;y;z").delimiter).toBe(",");
		expect(readCsv("Sales report\nname;price\nAnna;1,50\nBen;2,75").rows[1]).toEqual(["Anna", "1,50"]);
	});

	test("removes a byte order mark from the first name and puts it back", () => {
		const table = readCsv(decodeCsv(new Uint8Array([0xef, 0xbb, 0xbf, ...bytes("id,x\n1,2\n")])));
		expect(table.header).toEqual(["id", "x"]);
		expect(writeCsv(withHeader(table, table.rows), table)).toBe("\ufeffid,x\n1,2\n");
	});

	test("reads UTF-16 and Windows-1252 files", () => {
		const utf16 = new Uint8Array([0xff, 0xfe, ...[..."a,é"].flatMap((c) => [c.charCodeAt(0) & 255, c.charCodeAt(0) >> 8])]);
		expect(decodeCsv(utf16).text).toContain("a,é");
		const latin = decodeCsv(new Uint8Array([...bytes("name\nJos"), 0xe9, ...bytes("\n"), 0x80, 0x35]));
		expect(latin.encoding).toBe("Windows-1252");
		expect(latin.text).toBe("name\nJosé\n€5");
	});

	test("accepts repeated names, uneven rows and blank lines, and reports them", () => {
		const table = readCsv("id,name,name,\n1,a\n\n2,b,c,d,e\n");
		expect(columnLabels(table)).toEqual(["id", "name", "name (2)", "Column 4", "Column 5"]);
		expect(table.rows).toEqual([["1", "a", "", "", ""], ["2", "b", "c", "d", "e"]]);
		expect(table.uneven).toEqual([2, 4]);
		expect(table.blankLines).toBe(1);
	});

	test("explains files it cannot read", () => {
		expect(() => decodeCsv(new Uint8Array([0x50, 0x4b, 3, 4]))).toThrow("Excel or ZIP");
		expect(() => readCsv("  \n")).toThrow("no data");
		expect(() => readCsv('a,b\n"open,2\n3,4')).toThrow("quotation mark");
	});
});

describe("csv-dedupe-by-column", () => {
	const rows = [["asha@example.com", "0101"], ["ben@example.com", "0102"], ["Asha@Example.com ", "0103"], ["", "0104"], ["", "0105"], ["ben@example.com", "0106"]];

	test("keeps the first or the last match", () => {
		expect(dedupe(rows, { ...loose, columns: [0], keep: "first", keepEmpty: true })).toEqual({ kept: [0, 1, 3, 4], removed: [2, 5], repeatedKeys: 2, emptyKeys: 2 });
		expect(dedupe(rows, { ...loose, columns: [0], keep: "last", keepEmpty: true }).kept).toEqual([2, 3, 4, 5]);
	});

	test("matches exactly when asked to", () => {
		expect(dedupe(rows, { ignoreCase: false, ignoreSpaces: false, columns: [0], keep: "first", keepEmpty: true }).removed).toEqual([5]);
		expect(dedupe(rows, { ...loose, columns: [0], keep: "first", keepEmpty: false }).removed).toEqual([2, 4, 5]);
		expect(dedupe(rows, { ...loose, columns: [0, 1], keep: "first", keepEmpty: true }).removed).toEqual([]);
	});

	test("does not confuse cells that join to the same text or numbers with leading zeros", () => {
		const tricky = [["a", "b,c"], ["a,b", "c"], ["007", ""], ["7", ""]];
		expect(dedupe(tricky, { ...loose, columns: [0, 1], keep: "first", keepEmpty: true }).removed).toEqual([]);
	});

	test("handles 100,000 rows", () => {
		const many = readCsv(`id,group\n${Array.from({ length: 100_000 }, (_, i) => `${String(i).padStart(8, "0")},g${i % 750}`).join("\n")}\n`);
		const result = dedupe(many.rows, { ...loose, columns: [1], keep: "first", keepEmpty: true });
		expect(result.kept.length).toBe(750);
		expect(result.removed.length).toBe(99_250);
		expect(many.rows[42][0]).toBe("00000042");
	});
});
