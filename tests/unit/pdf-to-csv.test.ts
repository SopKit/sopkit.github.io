import { describe, expect, test } from "bun:test";
import { findTables, type Piece, type Rule } from "../../src/lib/pdf/find-tables";
import { parseBoundaries, toCsvFiles, toWorkbook } from "../../src/lib/pdf/table-export";
import { findDecimalMark, parseNumber, toCells } from "../../src/lib/pdf/table-numbers";

const SIZE = 10;
/** Every letter is 5 points wide. A cell ends or starts at "x". */
const cell = (text: string, x: number, y: number, right = false): Piece => ({ text, x: right ? x - text.length * 5 : x, y, width: text.length * 5, size: SIZE });

/** Date, description, withdrawal, deposit and balance, with the amounts set to the right. */
const statement = (): Piece[] =>
	[
		["Date", "Description", "Withdrawal", "Deposit", "Balance"],
		["01/03/2026", "Opening balance", "", "", "12,500.00"],
		["02/03/2026", "Payment to a store", "340.00", "", "12,160.00"],
		["05/03/2026", "Salary", "", "48,000.00", "60,160.00"],
		["09/03/2026", "Cash", "5,000.00", "", "55,160.00"],
	].flatMap((row, r) => row.flatMap((text, c) => (text ? [cell(text, [40, 110, 300, 380, 460][c], 100 + r * 20, c > 1)] : [])));

describe("pdf-to-csv", () => {
	test("keeps every amount in its column when cells are empty", () => {
		const { tables, rest } = findTables(statement(), []);
		expect(rest).toEqual([]);
		expect(tables.length).toBe(1);
		expect(tables[0].rows).toEqual([
			["Date", "Description", "Withdrawal", "Deposit", "Balance"],
			["01/03/2026", "Opening balance", "", "", "12,500.00"],
			["02/03/2026", "Payment to a store", "340.00", "", "12,160.00"],
			["05/03/2026", "Salary", "", "48,000.00", "60,160.00"],
			["09/03/2026", "Cash", "5,000.00", "", "55,160.00"],
		]);
	});

	test("uses drawn lines, also around a column that is empty but for its title", () => {
		const rules: Rule[] = [
			...[0, 100, 200, 300].map((x) => ({ x1: x, y1: 0, x2: x, y2: 60 })),
			...[0, 20, 40, 60].map((y) => ({ x1: 0, y1: y, x2: 300, y2: y })),
		];
		const pieces = [cell("Item", 5, 14), cell("Note", 105, 14), cell("Price", 205, 14), cell("Pen", 5, 34), cell("2.50", 205, 34), cell("Ink", 5, 54), cell("9.00", 205, 54)];
		const [table] = findTables(pieces, rules).tables;
		expect(table.ruled).toBe(true);
		expect(table.rows).toEqual([["Item", "Note", "Price"], ["Pen", "", "2.50"], ["Ink", "", "9.00"]]);
	});

	test("does not take running text for a table", () => {
		const lines = Array.from({ length: 6 }, (_, i) => cell("The reading room opens at nine in the morning", 60, 100 + i * 14));
		expect(findTables(lines, []).tables).toEqual([]);
	});

	test("reads printed numbers", () => {
		const value = (text: string, mark: "." | "," = ".") => parseNumber(text, mark)?.value ?? null;
		expect([value("1,250.00"), value("12,34,567.5"), value("(240.00)"), value("-5%"), value("120-"), value("₹ 1,25,000"), value("$3.10")]).toEqual([1250, 1234567.5, -240, -0.05, -120, 125000, 3.1]);
		expect([value("1.234,50", ","), value("1.250", ","), value("1.250", ".")]).toEqual([1234.5, 1250, 1.25]);
		// Codes, dates, long account numbers and versions are not amounts.
		for (const text of ["007", "02/03/2026", "1234567890123456", "1.2.3", "12-34", "A4", ""]) expect(value(text)).toBeNull();
	});

	test("finds out which decimal mark a document uses", () => {
		expect(findDecimalMark(["1.234,50", "12,00", "7"])).toBe(",");
		expect(findDecimalMark(["1,234.50", "12.00", "3,5"])).toBe(".");
	});

	test("treats a column with codes as text", () => {
		expect(toCells([["Code"], ["0412"], ["1190"]], ".")).toEqual([["Code"], ["0412"], ["1190"]]);
		// (3) next to amounts is a loss of three; next to words it is a footnote.
		const [[loss], , [note]] = [toCells([["(3)"], ["12"]], "."), 0, toCells([["(3)"], ["see below"]], ".")] as [ReturnType<typeof toCells>, number, ReturnType<typeof toCells>];
		expect((loss[0] as { value: number }).value).toBe(-3);
		expect(note[0]).toBe("(3)");
	});

	test("writes CSV with quotes where they are needed", async () => {
		const found = { sheets: [{ name: "Page 1", rows: [["Item", "Price"], ['Pen, "blue"', "1,250.00"], ["Refund", "(120.00)"]] }], notes: ["x"] };
		const [, plain] = await toCsvFiles(found, "list", { plain: true, decimal: "Detect", mark: false });
		expect(plain.name).toBe("list-page-1.csv");
		expect(plain.text).toBe('Item,Price\r\n"Pen, ""blue""",1250.00\r\nRefund,-120.00');
		const [, printed] = await toCsvFiles(found, "list", { plain: false, decimal: "Detect", mark: true });
		expect(printed.text).toContain('"1,250.00"');
		expect([...new Uint8Array(await (printed.blob as Blob).arrayBuffer()).subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
	});

	test("reads column edges typed by hand", () => {
		expect(parseBoundaries("90, 320 410")).toEqual([90, 320, 410]);
		expect(parseBoundaries(" ")).toEqual([]);
		expect(() => parseBoundaries("90, 20")).toThrow("rising");
	});
});

describe("pdf-to-xlsx", () => {
	test("stores amounts as numbers and codes as text", async () => {
		const found = { sheets: [{ name: "Page 1", rows: [["Code", "Qty", "Price"], ["007", "", "1,250.00"], ["0412", "3", "-5%"]] }], notes: [] };
		const [{ text, blob }] = await toWorkbook(found, "list", { numbers: true, decimal: "Detect" });
		expect(text).toBe("3 cells were saved as numbers.");
		const { default: JSZip } = await import("jszip");
		const zip = await JSZip.loadAsync(await (blob as Blob).arrayBuffer());
		const sheet = await zip.file("xl/worksheets/sheet1.xml")?.async("string");
		const cells = new Map([...(sheet ?? "").matchAll(/<c r="(\w+)"([^>]*)><v>([^<]*)<\/v>/g)].map(([, name, attributes, value]) => [name, /t="s"/.test(attributes) ? "text" : Number(value)]));
		expect(Object.fromEntries(cells)).toEqual({ A1: "text", B1: "text", C1: "text", A2: "text", C2: 1250, A3: "text", B3: 3, C3: -0.05 });
		// Format 4 is the built-in #,##0.00 of Excel.
		expect(await zip.file("xl/styles.xml")?.async("string")).toContain('numFmtId="4"');
	});
});
