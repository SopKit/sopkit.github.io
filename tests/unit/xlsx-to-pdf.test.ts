import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { strToU8, zipSync } from "fflate";
import writeExcelFile from "write-excel-file/node";
import { REGIONS, builtinFormat, regionFor, showGeneral, showValue } from "../../src/lib/spreadsheet/number-format";
import { type SheetPdfOptions, paginate, sheetsToPdf } from "../../src/lib/spreadsheet/sheet-pdf";
import { type Workbook, cellAt, readWorkbook } from "../../src/lib/spreadsheet/workbook";

const region = (id: string) => REGIONS.find((r) => r.id === id);
const us = region("us");
const show = (value: number | string | boolean, code: string, where = us) => showValue(value, code, where).text;

describe("number formats", () => {
	// Results printed in Microsoft's help pages for TEXT and for custom number formats.
	test("examples from Microsoft's documentation", () => {
		expect(show(1234.567, "$#,##0.00")).toBe("$1,234.57");
		expect(show(0.285, "0.0%")).toBe("28.5%");
		expect(show(4.34, "# ?/?")).toBe("4 1/3");
		expect(show(12200000, "0.00E+00")).toBe("1.22E+07");
		expect(show(1234567898, "[<=9999999]###-####;(###) ###-####")).toBe("(123) 456-7898");
		expect(show(1234, "0000000")).toBe("0001234");
		expect(show(123456, "##0° 00' 00''")).toBe("12° 34' 56''");
		expect(show(1234.59, "####.#")).toBe("1234.6");
		expect(show(8.9, "#.000")).toBe("8.900");
		expect(show(0.631, "0.#")).toBe("0.6");
		expect(show(12, "#.0#")).toBe("12.0");
		expect(show(1234.568, "#.0#")).toBe("1234.57");
		expect(show(5.3, "# ???/???")).toBe("5   3/10");
		expect(show(12000, "#,###")).toBe("12,000");
		expect(show(12000, "#,")).toBe("12");
		expect(show(12200000, "0.0,,")).toBe("12.2");
	});

	test("rounds the decimal value, not the binary one", () => {
		expect(show(1.005, "0.00")).toBe("1.01");
		expect(show(2.5, "0")).toBe("3");
		expect(show(-2.5, "0")).toBe("-3");
		expect(show(999.995, "#,##0.00")).toBe("1,000.00");
		expect(show(0.18, "0%")).toBe("18%");
		expect(show(9.996, "0.00E+00")).toBe("1.00E+01");
	});

	test("sections for negative numbers, zero and text", () => {
		const code = '#,##0.00_);[Red](#,##0.00);"-"??;"note: "@';
		expect(show(1234.5, code)).toBe("1,234.50 ");
		expect(showValue(-1234.5, code, us)).toEqual({ text: "(1,234.50)", colour: "ff0000" });
		expect(show(0, code).trim()).toBe("-");
		expect(show("late", code)).toBe("note: late");
		expect(show(-5, "$0.00")).toBe("-$5.00");
	});

	test("Indian, German and fixed lakh grouping", () => {
		expect(show(1234567.891, "#,##0.00", region("in"))).toBe("12,34,567.89");
		expect(show(123456789, "[$₹-4009] #,##0", region("in"))).toBe("₹ 12,34,56,789");
		expect(show(1234567.891, "#,##0.00", region("de"))).toBe("1.234.567,89");
		const lakh = "[>=10000000]##\\,##\\,##\\,##0;[>=100000]##\\,##\\,##0;##,##0";
		expect(show(12345678, lakh)).toBe("1,23,45,678");
		expect(show(250000, lakh)).toBe("2,50,000");
		expect(show(1500, lakh)).toBe("1,500");
	});

	test("General keeps whole numbers readable", () => {
		expect(showGeneral(0.1 + 0.2, us)).toBe("0.3");
		expect(showGeneral(3.14159265358979, us)).toBe("3.141592654");
		expect(showGeneral(919876543210, us)).toBe("919876543210");
		expect(showGeneral(0.00001234, us)).toBe("1.234E-05");
		expect(show(true, "0.00")).toBe("TRUE");
		expect(show("007", "General")).toBe("007");
	});

	// Day numbers: 1 is 1 January 1900 and 44197 is 1 January 2021, a Friday.
	test("dates and times", () => {
		expect(show(44197, "yyyy-mm-dd")).toBe("2021-01-01");
		expect(show(44197, 'dddd, mmmm d, yyyy')).toBe("Friday, January 1, 2021");
		expect(show(1, "d/m/yy")).toBe("1/1/00");
		expect(show(60, "d mmm yyyy")).toBe("29 Feb 1900");
		expect(show(44197.75, "dd-mmm-yy h:mm AM/PM")).toBe("01-Jan-21 6:00 PM");
		expect(show(0.5, "h:mm AM/PM")).toBe("12:00 PM");
		expect(show(44197.5215625, "hh:mm:ss")).toBe("12:31:03");
		expect(show(1.5, "[h]:mm")).toBe("36:00");
		expect(show(0.0011516, "mm:ss.0")).toBe("01:39.5");
		expect(show(0.999999, "h:mm")).toBe("0:00");
		expect(show(44197, "[$-407]d. mmmm yyyy")).toBe("1. Januar 2021");
		expect(showValue(0, "yyyy-mm-dd", us, true).text).toBe("1904-01-01");
	});

	test("the short date follows the reader's region", () => {
		expect(show(44285, builtinFormat(14, us))).toBe("3/30/2021");
		expect(show(44285, builtinFormat(14, region("in")), region("in"))).toBe("30-03-2021");
		expect(regionFor("en-IN").id).toBe("in");
		expect(regionFor("en-GB").id).toBe("uk");
		expect(regionFor("de-DE").id).toBe("de");
	});
});

const font = (name: string) => new Uint8Array(readFileSync(fileURLToPath(new URL(`../../node_modules/pdfjs-dist/standard_fonts/LiberationSans-${name}.ttf`, import.meta.url))));
const fonts = { regular: font("Regular"), bold: font("Bold"), italic: font("Italic"), boldItalic: font("BoldItalic") };
const A4: SheetPdfOptions = {
	pageWidth: 595.28, pageHeight: 841.89, margin: 28.35, orientation: "auto", fit: "width", region: us,
	gridLines: true, colours: true, repeatTitles: true, includeHidden: false, footer: true,
};

/** Converts every visible sheet and reads the PDF back with pdf.js, which shares no code with the writer. */
async function convert(book: Workbook, over: Partial<SheetPdfOptions> = {}) {
	const made = await sheetsToPdf(book, book.sheets.filter((s) => !s.hidden), { ...A4, ...over }, fonts, null, "Test");
	const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
	const doc = await pdfjs.getDocument({ data: made.bytes.slice(), verbosity: 0 }).promise;
	const pages: { text: string; width: number; height: number; right: number }[] = [];
	for (let n = 1; n <= doc.numPages; n++) {
		const page = await doc.getPage(n);
		const { items } = await page.getTextContent();
		const words = items.flatMap((i) => ("str" in i && i.str.trim() ? [i] : []));
		pages.push({ text: words.map((i) => i.str).join(" "), width: page.view[2], height: page.view[3], right: Math.max(...words.map((i) => i.transform[4] + i.width)) });
	}
	await doc.loadingTask.destroy();
	return { ...made, pages };
}

const xlsx = async (...args: Parameters<typeof writeExcelFile>) => readWorkbook(new Uint8Array(await writeExcelFile(...args).toBuffer()));

/** A workbook built from its parts, for what the writing library cannot make. */
function parts(sheet: string, over: { workbook?: string; styles?: string } = {}): Uint8Array {
	const ns = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
	const rel = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
	return zipSync({
		"_rels/.rels": strToU8(`<Relationships><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`),
		"xl/workbook.xml": strToU8(`<workbook ${ns}><sheets><sheet name="Costs" sheetId="1" r:id="rId1"/></sheets>${over.workbook ?? ""}</workbook>`),
		"xl/_rels/workbook.xml.rels": strToU8(`<Relationships><Relationship Id="rId1" Type="${rel}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${rel}/styles" Target="styles.xml"/></Relationships>`),
		"xl/styles.xml": strToU8(over.styles ?? `<styleSheet ${ns}><fonts><font><sz val="11"/></font></fonts><cellXfs><xf numFmtId="0" fontId="0"/><xf numFmtId="14" fontId="0"/></cellXfs></styleSheet>`),
		"xl/worksheets/sheet1.xml": strToU8(`<worksheet ${ns}>${sheet}</worksheet>`),
	});
}
const inline = (ref: string, text: string) => `<c r="${ref}" t="inlineStr"><is><t>${text}</t></is></c>`;

describe("workbook to PDF", () => {
	test("dates, money and percentages print as displayed", async () => {
		const book = await xlsx([
			["When", "Paid", "Tax", "Code"],
			[{ value: new Date(Date.UTC(2026, 11, 29)), format: "dd-mmm-yyyy" }, { value: 1234567.5, format: "[$₹-4009]#,##0.00" }, { value: 0.18, format: "0%" }, "00123"],
		]);
		const { pages } = await convert(book, { region: region("in") });
		expect(pages[0].text).toContain("29-Dec-2026");
		expect(pages[0].text).toContain("₹");
		expect(pages[0].text).toContain("12,34,567.50");
		expect(pages[0].text).toContain("18%");
		expect(pages[0].text).toContain("00123");
		expect(pages[0].text).not.toContain("T00:00");
	});

	test("a wide sheet turns to landscape and keeps every column on the page", async () => {
		const wide = [Array.from({ length: 30 }, (_, i) => `Column ${i + 1}`), Array.from({ length: 30 }, (_, i) => i * 1000)];
		const book = await xlsx(wide);
		const fitted = await convert(book);
		expect(fitted.pages).toHaveLength(1);
		expect(fitted.pages[0].width).toBeGreaterThan(fitted.pages[0].height);
		expect(fitted.pages[0].text).toContain("Column 30");
		expect(fitted.pages[0].right).toBeLessThanOrEqual(841.89 - 28);
		expect(fitted.sheets[0].scale).toBeLessThan(1);
		const upright = await convert(book, { orientation: "portrait" });
		expect(upright.pages[0].width).toBeLessThan(upright.pages[0].height);
		const full = await convert(book, { fit: "none" });
		expect(full.pages.length).toBeGreaterThan(1);
		expect(full.sheets[0].scale).toBe(1);
		expect(full.pages.map((p) => p.text).join(" ").match(/Column \d+/g)).toHaveLength(30);
	});

	test("several sheets, with headings repeated on every page", async () => {
		const rows = [["Number", "Name"], ...Array.from({ length: 120 }, (_, i) => [i + 1, `Item ${i + 1}`])];
		const book = await xlsx([{ data: rows, sheet: "First" }, { data: [["Only cell here"]], sheet: "Second" }]);
		const { pages, sheets } = await convert(book);
		expect(sheets.map((s) => s.name)).toEqual(["First", "Second"]);
		const first = pages.slice(0, sheets[0].pages);
		expect(first.length).toBeGreaterThan(1);
		for (const page of first) expect(page.text).toStartWith("Number Name");
		expect(first.flatMap((p) => p.text.match(/Item \d+/g))).toHaveLength(120);
		expect(pages[pages.length - 1].text).toContain(`Page ${pages.length} of ${pages.length}`);
		const once = await convert(book, { repeatTitles: false });
		expect(once.pages.filter((p) => p.text.includes("Number Name"))).toHaveLength(1);
		const single = await convert(book, { fit: "page" });
		expect(single.sheets.map((s) => s.pages)).toEqual([1, 1]);
	});

	test("hidden rows and columns stay out unless asked for", async () => {
		const sheet = `<cols><col min="2" max="2" width="10" hidden="1"/></cols><sheetData><row r="1">${inline("A1", "Shown")}${inline("B1", "Margin")}<c r="C1" s="1"><v>46385</v></c></row><row r="2" hidden="1">${inline("A2", "Salary")}</row><row r="3">${inline("A3", "Last")}</row></sheetData>`;
		const book = await readWorkbook(parts(sheet));
		const made = await convert(book);
		expect(made.pages[0].text).toContain("Shown 12/29/2026 Last");
		expect([made.sheets[0].hiddenRows, made.sheets[0].hiddenColumns]).toEqual([1, 1]);
		const all = await convert(book, { includeHidden: true });
		expect(all.pages[0].text).toContain("Margin");
		expect(all.pages[0].text).toContain("Salary");
	});

	test("merged cells print once and long text wraps instead of being cut", async () => {
		const long = Array.from({ length: 700 }, (_, i) => `w${i}`).join(" ");
		const book = await xlsx([[{ value: "Title over three columns", columnSpan: 3 }, null, null], ["a", { value: long, wrap: true }, "c"], ["d", "e", "f"]], { columns: [{ width: 8 }, { width: 20 }, { width: 8 }] });
		const { pages } = await convert(book);
		const text = pages.map((p) => p.text).join(" ");
		expect(text.match(/Title over/g)).toHaveLength(1);
		expect(new Set(text.match(/\bw\d+\b/g)).size).toBe(700);
		expect(text.match(/\bw\d+\b/g)).toHaveLength(700);
		expect(pages.length).toBeGreaterThan(1);
	});

	test("scripts the font lacks are reported by name", async () => {
		const made = await convert(await xlsx([["शहर", "Ünal", "Привет"], ["दिल्ली", "ok", "ok"]]));
		expect(made.pictureCells).toBe(2);
		expect(made.scripts).toEqual(["Devanagari (Hindi, Marathi, Nepali, Sanskrit)"]);
		expect(made.pages[0].text).toContain("Привет");
	});

	test("formulas: the saved result is used and missing ones are counted", async () => {
		const book = await readWorkbook(parts(`<sheetData><row r="1"><c r="A1"><f>2+3</f><v>5</v></c><c r="B1"><f>NOW()</f></c><c r="C1" t="e"><v>#DIV/0!</v></c><c r="D1" t="b"><v>1</v></c></row></sheetData>`));
		expect(book.sheets[0].unsolved).toBe(1);
		expect((await convert(book)).pages[0].text).toStartWith("5 #DIV/0! TRUE");
	});

	test("files that are not XLSX get a useful answer", async () => {
		const message = (bytes: Uint8Array) => readWorkbook(bytes).then(() => "opened", (e) => e.message as string);
		expect(await message(new Uint8Array())).toContain("empty");
		expect(await message(new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0, 0, 0, 0]))).toContain("old XLS");
		const locked = new Uint8Array(4096);
		locked.set([0xd0, 0xcf, 0x11, 0xe0]);
		[..."EncryptedPackage"].forEach((c, i) => (locked[1024 + i * 2] = c.charCodeAt(0)));
		expect(await message(locked)).toContain("password");
		expect(await message(strToU8("id,name\n1,Ada"))).toContain("CSV");
		expect(await message(zipSync({ "word/document.xml": strToU8("<a/>") }))).toContain("not an XLSX");
		expect(await message(strToU8("PK\u0003\u0004 broken"))).toContain("damaged");
	});

	test("cell references and page breaks", () => {
		expect(cellAt("A1")).toEqual({ column: 0, row: 0 });
		expect(cellAt("XFD1048576")).toEqual({ column: 16383, row: 1048575 });
		const rows = (pages: { row: number }[][]) => pages.map((p) => p.map((x) => x.row));
		expect(rows(paginate([10, 10, 10, 10, 10], 30, null, []))).toEqual([[0, 1, 2], [3, 4]]);
		expect(rows(paginate([10, 10, 10, 10, 10], 30, [0, 0], []))).toEqual([[0, 1, 2], [0, 3, 4]]);
		// Rows 2 and 3 are joined by a merged cell, so they move together.
		expect(rows(paginate([10, 10, 10, 10], 30, null, [{ row: 2, rowSpan: 2 }]))).toEqual([[0, 1], [2, 3]]);
		const cut = paginate([10, 70], 30, null, []);
		expect(cut[cut.length - 1][0].to).toBe(70);
	});
});
