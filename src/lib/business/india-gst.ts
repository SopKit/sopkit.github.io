import type { DocModel, DocTotal } from "./doc-model";
import { formatDocDate, formatMoney, formatQuantity, readNumber, roundTo, type DocCurrency } from "./money";

/**
 * GST invoice arithmetic and the checks a tax invoice needs under rule 46 of the
 * CGST Rules, 2017 (bill of supply: rule 49; composition wording: rule 5(1)(f)).
 */

export interface GstState {
	code: string;
	name: string;
	/** Union territories without a legislature charge UTGST instead of SGST. */
	ut?: true;
}

export const GST_STATES: GstState[] = [
	{ code: "35", name: "Andaman and Nicobar Islands", ut: true },
	{ code: "37", name: "Andhra Pradesh" },
	{ code: "12", name: "Arunachal Pradesh" },
	{ code: "18", name: "Assam" },
	{ code: "10", name: "Bihar" },
	{ code: "04", name: "Chandigarh", ut: true },
	{ code: "22", name: "Chhattisgarh" },
	{ code: "26", name: "Dadra and Nagar Haveli and Daman and Diu", ut: true },
	{ code: "07", name: "Delhi" },
	{ code: "30", name: "Goa" },
	{ code: "24", name: "Gujarat" },
	{ code: "06", name: "Haryana" },
	{ code: "02", name: "Himachal Pradesh" },
	{ code: "01", name: "Jammu and Kashmir" },
	{ code: "20", name: "Jharkhand" },
	{ code: "29", name: "Karnataka" },
	{ code: "32", name: "Kerala" },
	{ code: "38", name: "Ladakh", ut: true },
	{ code: "31", name: "Lakshadweep", ut: true },
	{ code: "23", name: "Madhya Pradesh" },
	{ code: "27", name: "Maharashtra" },
	{ code: "14", name: "Manipur" },
	{ code: "17", name: "Meghalaya" },
	{ code: "15", name: "Mizoram" },
	{ code: "13", name: "Nagaland" },
	{ code: "21", name: "Odisha" },
	{ code: "34", name: "Puducherry" },
	{ code: "03", name: "Punjab" },
	{ code: "08", name: "Rajasthan" },
	{ code: "11", name: "Sikkim" },
	{ code: "33", name: "Tamil Nadu" },
	{ code: "36", name: "Telangana" },
	{ code: "16", name: "Tripura" },
	{ code: "09", name: "Uttar Pradesh" },
	{ code: "05", name: "Uttarakhand" },
	{ code: "19", name: "West Bengal" },
];

export const EXPORT_CODE = "96";

export function stateLabel(code: string): string {
	if (code === EXPORT_CODE) return "Outside India (export)";
	const state = GST_STATES.find((s) => s.code === code);
	return state ? `${state.name} (${state.code})` : "";
}

const BASE36 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Check character of the first 14 characters of a GSTIN. */
export function gstinCheckCharacter(first14: string): string {
	let sum = 0;
	for (let i = 0; i < 14; i++) {
		const product = BASE36.indexOf(first14[i]) * (i % 2 === 0 ? 1 : 2);
		sum += Math.floor(product / 36) + (product % 36);
	}
	return BASE36[(36 - (sum % 36)) % 36];
}

/** Null when the GSTIN is well formed, else what is wrong with it. */
export function gstinProblem(raw: string): string | null {
	const gstin = raw.trim().toUpperCase();
	if (gstin.length !== 15) return `has ${gstin.length} characters; a GSTIN has 15`;
	if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][0-9A-Z]{3}$/.test(gstin)) return "does not follow the GSTIN pattern (state code, PAN, three more characters)";
	if (gstinCheckCharacter(gstin.slice(0, 14)) !== gstin[14]) return "has a wrong last character, so one of the characters is mistyped";
	return null;
}

export type GstDocType = "tax-invoice" | "bill-of-supply" | "composition" | "unregistered";

export const GST_DOC_TYPES: { value: GstDocType; label: string; title: string }[] = [
	{ value: "tax-invoice", label: "Tax invoice (you charge GST)", title: "Tax Invoice" },
	{ value: "bill-of-supply", label: "Bill of supply (exempt goods or services)", title: "Bill of Supply" },
	{ value: "composition", label: "Bill of supply (composition scheme)", title: "Bill of Supply" },
	{ value: "unregistered", label: "Invoice (not registered for GST)", title: "Invoice" },
];

export interface GstItem {
	id: number;
	description: string;
	hsn: string;
	quantity: string;
	unit: string;
	rate: string;
	gst: string;
}

export interface GstInvoiceState {
	docType: GstDocType;
	number: string;
	date: string;
	dueDate: string;
	currency: DocCurrency;
	logo: string;
	sellerName: string;
	sellerAddress: string;
	sellerState: string;
	sellerGstin: string;
	sellerContact: string;
	buyerName: string;
	buyerAddress: string;
	buyerState: string;
	buyerGstin: string;
	shipTo: string;
	placeOfSupply: string;
	reverseCharge: boolean;
	exportUnderLut: boolean;
	items: GstItem[];
	discount: string;
	discountMode: "percent" | "amount";
	roundOff: boolean;
	bank: string;
	terms: string;
}

export interface GstLine {
	description: string;
	hsn: string;
	quantity: number;
	unit: string;
	rate: number;
	gst: number;
	gross: number;
	discount: number;
	taxable: number;
	cgst: number;
	sgst: number;
	igst: number;
	total: number;
}

export interface GstTotals {
	lines: GstLine[];
	interState: boolean;
	chargesTax: boolean;
	localTaxName: "SGST" | "UTGST";
	gross: number;
	discount: number;
	taxable: number;
	cgst: number;
	sgst: number;
	igst: number;
	roundOff: number;
	total: number;
	byRate: { rate: number; taxable: number; cgst: number; sgst: number; igst: number }[];
}

export function computeGstInvoice(state: GstInvoiceState): GstTotals {
	const isExport = state.placeOfSupply === EXPORT_CODE;
	const interState = isExport || state.placeOfSupply !== state.sellerState;
	const chargesTax = state.docType === "tax-invoice" && !(isExport && state.exportUnderLut);

	const base = state.items.map((item) => {
		const quantity = Math.max(0, readNumber(item.quantity) ?? 0);
		const rate = Math.max(0, readNumber(item.rate) ?? 0);
		return { item, quantity, rate, gross: roundTo(quantity * rate) };
	});
	const gross = roundTo(base.reduce((sum, b) => sum + b.gross, 0));
	const typed = Math.max(0, readNumber(state.discount) ?? 0);
	const discount = Math.min(gross, roundTo(state.discountMode === "percent" ? (gross * typed) / 100 : typed));

	// The discount comes off the taxable value, shared between lines by value.
	// The last line with a value takes the rounding difference.
	const lastWithValue = base.reduce((last, b, index) => (b.gross > 0 ? index : last), -1);
	let shared = 0;
	const lines = base.map((b, index): GstLine => {
		let share = 0;
		if (discount > 0 && b.gross > 0) {
			share = index === lastWithValue ? roundTo(discount - shared) : roundTo((discount * b.gross) / gross);
			shared = roundTo(shared + share);
		}
		const taxable = roundTo(b.gross - share);
		const gst = Math.max(0, readNumber(b.item.gst) ?? 0);
		const half = chargesTax && !interState ? roundTo((taxable * gst) / 200) : 0;
		const igst = chargesTax && interState ? roundTo((taxable * gst) / 100) : 0;
		return {
			description: b.item.description,
			hsn: b.item.hsn.trim(),
			quantity: b.quantity,
			unit: b.item.unit.trim(),
			rate: b.rate,
			gst,
			gross: b.gross,
			discount: share,
			taxable,
			cgst: half,
			sgst: half,
			igst,
			total: roundTo(taxable + half * 2 + igst),
		};
	});

	const sum = (key: "taxable" | "cgst" | "sgst" | "igst") => roundTo(lines.reduce((total, l) => total + l[key], 0));
	const taxable = sum("taxable");
	const cgst = sum("cgst");
	const sgst = sum("sgst");
	const igst = sum("igst");
	// Under reverse charge the buyer pays the tax to the government, not to the seller.
	const collected = state.reverseCharge ? 0 : cgst + sgst + igst;
	const exact = roundTo(taxable + collected);
	const total = state.roundOff ? Math.round(exact) : exact;

	const rates = [...new Set(lines.filter((l) => l.taxable > 0).map((l) => l.gst))].sort((a, b) => a - b);
	return {
		lines,
		interState,
		chargesTax,
		localTaxName: GST_STATES.find((s) => s.code === state.placeOfSupply)?.ut ? "UTGST" : "SGST",
		gross,
		discount,
		taxable,
		cgst,
		sgst,
		igst,
		roundOff: roundTo(total - exact),
		total,
		byRate: rates.map((rate) => {
			const group = lines.filter((l) => l.gst === rate);
			const add = (key: "taxable" | "cgst" | "sgst" | "igst") => roundTo(group.reduce((t, l) => t + l[key], 0));
			return { rate, taxable: add("taxable"), cgst: add("cgst"), sgst: add("sgst"), igst: add("igst") };
		}),
	};
}

/** Problems that would leave the invoice short of a rule 46 or rule 49 particular. */
export function checkGstInvoice(state: GstInvoiceState, totals: GstTotals): string[] {
	const problems: string[] = [];
	const registered = state.docType !== "unregistered";
	const isTax = state.docType === "tax-invoice";

	if (!state.sellerName.trim() || !state.sellerAddress.trim()) problems.push("Add your name and address.");
	if (registered) {
		const issue = gstinProblem(state.sellerGstin);
		if (!state.sellerGstin.trim()) problems.push("Add your GSTIN.");
		else if (issue) problems.push(`Your GSTIN ${issue}.`);
		else if (state.sellerGstin.trim().slice(0, 2) !== state.sellerState)
			problems.push(`Your GSTIN starts with ${state.sellerGstin.trim().slice(0, 2)}, but the state you chose has code ${state.sellerState}.`);
	}
	if (!/^[A-Za-z0-9/-]{1,16}$/.test(state.number.trim()))
		problems.push("The invoice number needs 1 to 16 characters: letters, digits, hyphen and slash only.");
	if (!state.date) problems.push("Choose the invoice date.");
	if (state.dueDate && state.date && state.dueDate < state.date) problems.push("The due date is before the invoice date.");

	if (!state.buyerName.trim()) problems.push("Add the customer's name.");
	const buyerGstin = state.buyerGstin.trim();
	if (buyerGstin) {
		const issue = gstinProblem(buyerGstin);
		if (issue) problems.push(`The customer's GSTIN ${issue}.`);
		else if (state.buyerState !== EXPORT_CODE && buyerGstin.slice(0, 2) !== state.buyerState)
			problems.push(`The customer's GSTIN starts with ${buyerGstin.slice(0, 2)}, but the state you chose has code ${state.buyerState}.`);
	} else if (isTax && totals.taxable >= 50000 && !state.buyerAddress.trim()) {
		problems.push("The customer has no GSTIN and the taxable value is ₹50,000 or more, so their address and state must be shown.");
	}

	state.items.forEach((item, index) => {
		const line = `Line ${index + 1}`;
		if (!item.description.trim()) problems.push(`${line}: add a description.`);
		if (registered && !/^\d{4}(\d{2}){0,2}$/.test(item.hsn.trim())) problems.push(`${line}: the HSN or SAC code should have 4, 6 or 8 digits.`);
		if ((readNumber(item.quantity) ?? 0) <= 0) problems.push(`${line}: the quantity must be above zero.`);
		if ((readNumber(item.rate) ?? -1) < 0) problems.push(`${line}: enter a rate of zero or more.`);
		const gst = readNumber(item.gst);
		if (isTax && (gst === null || gst < 0 || gst > 100)) problems.push(`${line}: enter a GST rate between 0 and 100.`);
	});
	const discount = state.discount.trim() ? readNumber(state.discount) : 0;
	if (discount === null || discount < 0) problems.push("Enter a discount of zero or more, or leave it empty.");
	else if (state.discountMode === "percent" && discount > 100) problems.push("The discount cannot be more than 100%.");
	else if (state.discountMode === "amount" && discount > totals.gross) problems.push("The discount is larger than the value of the items.");
	return problems;
}

const ONES = [
	"", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen",
	"Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function below100(n: number): string {
	if (n < 20) return ONES[n];
	return n % 10 ? `${TENS[Math.floor(n / 10)]}-${ONES[n % 10]}` : TENS[Math.floor(n / 10)];
}

/** Whole number in Indian words: crore, lakh, thousand. */
export function indianWords(n: number): string {
	if (n === 0) return "Zero";
	const parts: string[] = [];
	const crore = Math.floor(n / 1e7);
	if (crore) parts.push(`${indianWords(crore)} Crore`);
	const lakh = Math.floor((n % 1e7) / 1e5);
	if (lakh) parts.push(`${below100(lakh)} Lakh`);
	const thousand = Math.floor((n % 1e5) / 1000);
	if (thousand) parts.push(`${below100(thousand)} Thousand`);
	const hundred = Math.floor((n % 1000) / 100);
	if (hundred) parts.push(`${ONES[hundred]} Hundred`);
	if (n % 100) parts.push(below100(n % 100));
	return parts.join(" ");
}

export function rupeesInWords(value: number): string {
	const paiseTotal = Math.round(roundTo(value) * 100);
	const rupees = Math.floor(paiseTotal / 100);
	const paise = paiseTotal % 100;
	return `Rupees ${indianWords(rupees)}${paise ? ` and ${below100(paise)} Paise` : ""} Only`;
}

export function buildGstDocument(state: GstInvoiceState, totals: GstTotals): DocModel {
	const money = (value: number) => formatMoney(value, state.currency);
	const plain = (value: number) => money(value).replace(/^[^\d-]+/, "");
	const type = GST_DOC_TYPES.find((t) => t.value === state.docType) ?? GST_DOC_TYPES[0];
	const isTax = state.docType === "tax-invoice";
	const isExport = state.placeOfSupply === EXPORT_CODE;
	const showTax = totals.chargesTax;
	const hasDiscount = totals.discount > 0;
	const hasHsn = totals.lines.some((l) => l.hsn);
	const taxNames = totals.interState ? "IGST" : `CGST + ${totals.localTaxName}`;

	const columns = [
		{ label: "#", width: 4 },
		{ label: "Description", width: 30 },
		...(hasHsn ? [{ label: "HSN/SAC", width: 11 }] : []),
		{ label: "Qty", width: 10, align: "right" as const },
		{ label: "Rate", width: 13, align: "right" as const },
		...(hasDiscount ? [{ label: "Discount", width: 12, align: "right" as const }] : []),
		{ label: isTax ? "Taxable value" : "Amount", width: 15, align: "right" as const },
		...(showTax ? [{ label: "GST", width: 8, align: "right" as const }, { label: "Tax", width: 13, align: "right" as const }] : []),
	];
	const rows = totals.lines.map((l, i) => [
		String(i + 1),
		l.description,
		...(hasHsn ? [l.hsn] : []),
		`${formatQuantity(l.quantity)}${l.unit ? ` ${l.unit}` : ""}`,
		plain(l.rate),
		...(hasDiscount ? [plain(l.discount)] : []),
		plain(l.taxable),
		...(showTax ? [`${formatQuantity(l.gst)}%`, plain(roundTo(l.cgst + l.sgst + l.igst))] : []),
	]);

	const summaryTotals: DocTotal[] = [];
	if (hasDiscount) {
		summaryTotals.push({ label: "Value before discount", value: money(totals.gross) });
		summaryTotals.push({ label: "Discount", value: `-${money(totals.discount)}` });
	}
	if (showTax || hasDiscount) summaryTotals.push({ label: isTax ? "Taxable value" : "Value after discount", value: money(totals.taxable) });
	if (showTax && totals.interState) summaryTotals.push({ label: "IGST", value: money(totals.igst) });
	if (showTax && !totals.interState) {
		summaryTotals.push({ label: "CGST", value: money(totals.cgst) });
		summaryTotals.push({ label: totals.localTaxName, value: money(totals.sgst) });
	}
	if (showTax && state.reverseCharge)
		summaryTotals.push({ label: "Tax payable by the recipient", value: `-${money(roundTo(totals.cgst + totals.sgst + totals.igst))}` });
	if (totals.roundOff) summaryTotals.push({ label: "Round off", value: money(totals.roundOff) });
	summaryTotals.push({ label: "Total payable", value: money(totals.total), strong: true });

	const footnotes: string[] = [];
	if (isTax && isExport)
		footnotes.push(
			state.exportUnderLut
				? "SUPPLY MEANT FOR EXPORT UNDER BOND OR LETTER OF UNDERTAKING WITHOUT PAYMENT OF INTEGRATED TAX"
				: "SUPPLY MEANT FOR EXPORT ON PAYMENT OF INTEGRATED TAX",
		);

	return {
		title: type.title,
		subtitle: state.docType === "composition" ? "Composition taxable person, not eligible to collect tax on supplies" : undefined,
		logo: state.logo || undefined,
		from: {
			label: "",
			name: state.sellerName,
			details: [
				state.sellerAddress,
				stateLabel(state.sellerState),
				state.docType !== "unregistered" && state.sellerGstin.trim() ? `GSTIN: ${state.sellerGstin.trim().toUpperCase()}` : "",
				state.sellerContact,
			]
				.filter((s) => s.trim())
				.join("\n"),
		},
		parties: [
			{
				label: "Bill to",
				name: state.buyerName,
				details: [
					state.buyerAddress,
					state.buyerState === EXPORT_CODE ? "" : stateLabel(state.buyerState),
					state.buyerGstin.trim() ? `GSTIN: ${state.buyerGstin.trim().toUpperCase()}` : "",
				]
					.filter((s) => s.trim())
					.join("\n"),
			},
			...(state.shipTo.trim() ? [{ label: "Deliver to", name: "", details: state.shipTo }] : []),
		],
		meta: [
			[type.title === "Bill of Supply" ? "Bill no." : "Invoice no.", state.number.trim()],
			["Date", formatDocDate(state.date)],
			...(state.dueDate ? [["Due date", formatDocDate(state.dueDate)] as [string, string]] : []),
			...(isTax
				? ([
						["Place of supply", stateLabel(state.placeOfSupply)],
						["Reverse charge", state.reverseCharge ? "Yes" : "No"],
					] as [string, string][])
				: []),
		],
		items: { columns, rows },
		totals: summaryTotals,
		words: state.currency === "INR" ? rupeesInWords(totals.total) : undefined,
		summary:
			showTax && totals.byRate.length
				? {
						title: `Tax summary (${taxNames})`,
						columns: totals.interState
							? [
									{ label: "GST rate", width: 20 },
									{ label: "Taxable value", width: 40, align: "right" },
									{ label: "IGST", width: 40, align: "right" },
								]
							: [
									{ label: "GST rate", width: 20 },
									{ label: "Taxable value", width: 30, align: "right" },
									{ label: "CGST", width: 25, align: "right" },
									{ label: totals.localTaxName, width: 25, align: "right" },
								],
						rows: totals.byRate.map((r) =>
							totals.interState
								? [`${formatQuantity(r.rate)}%`, plain(r.taxable), plain(r.igst)]
								: [
										`${formatQuantity(r.rate)}%`,
										plain(r.taxable),
										`${plain(r.cgst)} (${formatQuantity(r.rate / 2)}%)`,
										`${plain(r.sgst)} (${formatQuantity(r.rate / 2)}%)`,
									],
						),
					}
				: undefined,
		blocks: [
			{ title: "Bank details", text: state.bank },
			{ title: "Terms", text: state.terms },
		],
		signatures: [`For ${state.sellerName.trim() || "the supplier"}: authorised signatory`],
		footnote: footnotes.join("\n") || undefined,
	};
}
