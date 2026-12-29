import { describe, expect, test } from "bun:test";
import { buildGstDocument, checkGstInvoice, computeGstInvoice, EXPORT_CODE, gstinProblem, indianWords, rupeesInWords, type GstInvoiceState } from "../../src/lib/business/india-gst";

const base: GstInvoiceState = {
	docType: "tax-invoice", number: "INV/26-27/001", date: "2026-12-29", dueDate: "", currency: "INR", logo: "",
	sellerName: "Asha Traders", sellerAddress: "Pune", sellerState: "27", sellerGstin: "27AAPFU0939F1ZV", sellerContact: "",
	buyerName: "Buyer", buyerAddress: "Bengaluru", buyerState: "29", buyerGstin: "", shipTo: "", placeOfSupply: "27",
	reverseCharge: false, exportUnderLut: false,
	items: [
		{ id: 1, description: "Chair", hsn: "9403", quantity: "2", unit: "Nos", rate: "4500", gst: "18" },
		{ id: 2, description: "Notebook", hsn: "4820", quantity: "10", unit: "Nos", rate: "100", gst: "5" },
	],
	discount: "", discountMode: "percent", roundOff: true, bank: "", terms: "",
};

describe("GST invoice", () => {
	test("splits tax into CGST and SGST inside one state", () => {
		const t = computeGstInvoice(base);
		// 9000 x 18% = 1620 and 1000 x 5% = 50
		expect([t.taxable, t.cgst, t.sgst, t.igst, t.total]).toEqual([10000, 835, 835, 0, 11670]);
		expect(t.localTaxName).toBe("SGST");
		expect(checkGstInvoice(base, t)).toEqual([]);
	});
	test("charges IGST when the place of supply is another state", () => {
		const t = computeGstInvoice({ ...base, placeOfSupply: "29" });
		expect([t.cgst, t.sgst, t.igst, t.total]).toEqual([0, 0, 1670, 11670]);
	});
	test("takes the discount off before the tax", () => {
		const t = computeGstInvoice({ ...base, discount: "10" });
		expect([t.discount, t.taxable, t.cgst + t.sgst, t.total]).toEqual([1000, 9000, 1503, 10503]);
	});
	test("rounds to the rupee and shows the difference", () => {
		const t = computeGstInvoice({ ...base, items: [{ ...base.items[0], quantity: "1", rate: "999.50" }] });
		// CGST and SGST are 89.955 each, rounded to 89.96
		expect([t.cgst, t.sgst, t.roundOff, t.total]).toEqual([89.96, 89.96, -0.42, 1179]);
	});
	test("leaves the tax out of the total under reverse charge, and out of exports under LUT", () => {
		expect(computeGstInvoice({ ...base, reverseCharge: true }).total).toBe(10000);
		const lut = computeGstInvoice({ ...base, placeOfSupply: EXPORT_CODE, exportUnderLut: true });
		expect([lut.igst, lut.total]).toEqual([0, 10000]);
		expect(computeGstInvoice({ ...base, placeOfSupply: EXPORT_CODE }).igst).toBe(1670);
	});
	test("a bill of supply never charges tax", () => {
		const t = computeGstInvoice({ ...base, docType: "bill-of-supply" });
		expect(t.total).toBe(10000);
		const doc = JSON.stringify(buildGstDocument({ ...base, docType: "composition" }, t));
		expect(doc).toContain("not eligible to collect tax on supplies");
		expect(doc).not.toContain("CGST");
	});
	test("union territories without a legislature use UTGST", () => {
		expect(computeGstInvoice({ ...base, sellerState: "04", placeOfSupply: "04" }).localTaxName).toBe("UTGST");
		expect(computeGstInvoice({ ...base, sellerState: "07", placeOfSupply: "07" }).localTaxName).toBe("SGST");
	});
	test("GSTIN check character", () => {
		expect(gstinProblem("27AAPFU0939F1ZV")).toBeNull();
		expect(gstinProblem("27AAPFU0939F1ZW")).toContain("last character");
		expect(gstinProblem("27AAPFU0939F1Z")).toContain("14 characters");
	});
	test("reports what rule 46 still needs", () => {
		const bad = { ...base, number: "INV-2026-2027-00001", sellerGstin: "", buyerName: "", items: [{ ...base.items[0], hsn: "" }] };
		const problems = checkGstInvoice(bad, computeGstInvoice(bad)).join(" ");
		for (const word of ["GSTIN", "1 to 16 characters", "customer's name", "HSN"]) expect(problems).toContain(word);
	});
	test("amount in words uses lakh and crore", () => {
		expect(indianWords(12345678)).toBe("One Crore Twenty-Three Lakh Forty-Five Thousand Six Hundred Seventy-Eight");
		expect(rupeesInWords(11670.5)).toBe("Rupees Eleven Thousand Six Hundred Seventy and Fifty Paise Only");
	});
});
