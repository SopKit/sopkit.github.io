import { describe, expect, test } from "bun:test";
import { buildDocument, initialDocState, parseMinutes, parsePastedRows, roundMinutes, blankItem, type DocKind, type DocState } from "../../src/lib/business/documents";
import { formatMoney, readNumber } from "../../src/lib/business/money";
import { renderDocPdf } from "../../src/lib/business/doc-pdf";

const today = new Date(2026, 11, 29);
const make = (kind: DocKind, part: Partial<DocState> = {}) => buildDocument({ ...initialDocState(kind, today), ...part });
const total = (doc: ReturnType<typeof make>, label: string) => doc.model.totals.find((t) => t.label === label)?.value;

describe("business documents", () => {
	test("receipt: paid in full, part paid and bill with a due date", () => {
		const paid = make("receipt");
		expect(paid.totals.total).toBe(87);
		expect(paid.totals.balance).toBe(0);
		expect(total(paid, "Amount paid")).toBe("$87.00");
		const part = make("receipt", { paid: "50" });
		expect(total(part, "Balance due")).toBe("$37.00");
		const bill = make("receipt", { heading: "Bill" });
		expect(total(bill, "Amount due")).toBe("$87.00");
		expect(bill.model.meta).toContainEqual(["Payment due date", "12 Jan 2027"]);
	});
	test("quotation adds GST after the discount", () => {
		const doc = make("quotation", { discount: "10" });
		// 31,000 - 3,100 = 27,900; GST 5,022
		expect([doc.totals.subtotal, doc.totals.discount, doc.totals.tax, doc.totals.total]).toEqual([31000, 3100, 5022, 32922]);
		expect(total(doc, "Total")).toBe("₹32,922.00");
	});
	test("purchase order adds shipping after tax", () => {
		const doc = make("purchase-order", { tax: "10", charge: "25" });
		// 222 + 168 = 390; tax 39; shipping 25
		expect(doc.totals.total).toBe(454);
	});
	test("credit note needs the original invoice", () => {
		const doc = make("credit-note");
		expect(doc.totals.total).toBe(83.6);
		expect(doc.problems).toEqual([]);
		expect(make("credit-note", { extras: {} }).problems.join()).toContain("invoice this credit note corrects");
	});
	test("packing slip shows what is still to follow and no prices", () => {
		const doc = make("packing-slip");
		expect(doc.model.items.rows[1].at(-1)).toBe("4");
		expect(total(doc, "Units shipped")).toBe("32");
		expect(JSON.stringify(doc.model)).not.toContain("$");
	});
	test("expense report subtracts the advance", () => {
		const doc = make("expense-report", { paid: "400" });
		expect(doc.totals.total).toBe(341);
		expect(total(doc, "To be returned by employee")).toBe("$59.00");
	});
	test("hours can be typed three ways and rounded", () => {
		expect([parseMinutes("7.5"), parseMinutes("7:30"), parseMinutes("09:00-17:30"), parseMinutes("22:00-06:00"), parseMinutes("abc")]).toEqual([450, 450, 510, 480, null]);
		expect([roundMinutes(52, "6"), roundMinutes(52, "15"), roundMinutes(46, "15up"), roundMinutes(45, "15up")]).toEqual([54, 45, 60, 45]);
		const doc = make("invoice-hours");
		// 1:30 + 3:45 + 2.25 h = 7.5 h x 60
		expect([doc.totals.hours, doc.totals.total]).toEqual([7.5, 450]);
	});
	test("pasted rows", () => {
		expect(parsePastedRows("Chair\t2\t$1,250.00\nLamp | 1 | 38", "priced")).toEqual([
			{ description: "Chair", quantity: "2", price: "1,250.00" },
			{ description: "Lamp", quantity: "1", price: "38" },
		]);
		expect(readNumber("1,250.00")).toBe(1250);
	});
	test("rounding stays exact to the cent", () => {
		const doc = make("receipt", { items: [blankItem(1, { description: "x", quantity: "3", price: "1.005" })], tax: "0" });
		expect(doc.totals.total).toBe(3.02);
	});
	test("rupees use lakh grouping and yen has no decimals", () => {
		expect(formatMoney(1234567.5, "INR")).toBe("₹12,34,567.50");
		expect(formatMoney(1234.4, "JPY")).toBe("¥1,234");
	});
	test("the PDF is a PDF, and letters the font lacks are refused with their names", async () => {
		const bytes = await renderDocPdf(make("quotation").model, "A4");
		expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-");
		await expect(renderDocPdf(make("receipt", { toName: "राम" }).model, "A4")).rejects.toThrow("र");
	}, 30000);
});
