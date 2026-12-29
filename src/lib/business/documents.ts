import type { DocColumn, DocModel, DocTotal, PaperSize } from "./doc-model";
import { currencyDigits, formatDocDate, formatMoney, formatQuantity, isoDate, readNumber, roundTo, type DocCurrency } from "./money";

/** Rules and wording for the simple business documents (everything except the GST invoice). */

export type DocKind =
	| "receipt"
	| "quotation"
	| "purchase-order"
	| "proforma-invoice"
	| "credit-note"
	| "packing-slip"
	| "expense-report"
	| "invoice-hours";

/** How a line of the document is entered and added up. */
export type LineMode = "priced" | "packing" | "expense" | "hours";

export interface DocItem {
	id: number;
	description: string;
	/** Item code, SKU, HS code or HSN, depending on the document. */
	code: string;
	quantity: string;
	price: string;
	date: string;
	category: string;
	ordered: string;
	hours: string;
}

export interface ExtraField {
	key: string;
	label: string;
	value: string;
	options?: string[];
	type?: "date";
}

export interface DocKindConfig {
	headings: string[];
	numberLabel: string;
	number: string;
	/** Second date: due date, validity or delivery date. */
	date2?: { label: string; days: number };
	from: { label: string; name: string; details: string };
	to: { label: string; name: string; details: string };
	/** Optional third address, e.g. "Ship to". */
	other?: string;
	extras: ExtraField[];
	lines: LineMode;
	codeLabel?: string;
	items: Partial<DocItem>[];
	currency: DocCurrency;
	paper: PaperSize;
	taxName: string;
	tax: string;
	/** Label of one extra charge added after tax, e.g. "Shipping". */
	charge?: string;
	/** Asks how much was already paid and prints the balance. */
	paid?: string;
	totalLabel: string;
	notesLabel: string;
	notes: string;
	signatures: string[];
	footnote?: string;
}

export const EXPENSE_CATEGORIES = ["Travel", "Accommodation", "Meals", "Mileage", "Supplies", "Phone and internet", "Training", "Other"];

const PRICED_SAMPLE_FROM = { label: "From", name: "Your business name", details: "Street address\nCity, postcode\nemail@example.com" };
const PRICED_SAMPLE_TO = { label: "To", name: "Customer name", details: "Customer address" };

export const DOC_KINDS: Record<DocKind, DocKindConfig> = {
	receipt: {
		headings: ["Receipt", "Cash Receipt", "Payment Receipt", "Bill", "Cash Memo"],
		numberLabel: "Receipt or bill number",
		number: "R-0001",
		date2: { label: "Payment due date", days: 14 },
		from: PRICED_SAMPLE_FROM,
		to: { label: "Received from", name: "Customer name", details: "" },
		extras: [
			{ key: "Payment method", label: "Payment method", value: "Cash", options: ["Cash", "Card", "Bank transfer", "UPI", "Cheque", "Mobile wallet", "Other"] },
			{ key: "Payment reference", label: "Payment reference (optional)", value: "" },
		],
		lines: "priced",
		items: [
			{ description: "Coffee service", quantity: "1", price: "45" },
			{ description: "Pastries", quantity: "12", price: "3.50" },
		],
		currency: "USD",
		paper: "Letter",
		taxName: "Tax",
		tax: "0",
		paid: "Amount received",
		totalLabel: "Total",
		notesLabel: "Notes",
		notes: "Thank you for your business.",
		signatures: [],
	},
	quotation: {
		headings: ["Quotation", "Estimate", "Quote"],
		numberLabel: "Quotation number",
		number: "Q-0001",
		date2: { label: "Valid until", days: 15 },
		from: PRICED_SAMPLE_FROM,
		to: { label: "Prepared for", name: "Client name", details: "Client address" },
		extras: [{ key: "Subject", label: "Subject (optional)", value: "Website for your business" }],
		lines: "priced",
		codeLabel: "HSN/SAC",
		items: [
			{ description: "Website design and development", quantity: "1", price: "25000" },
			{ description: "Hosting and maintenance (1 year)", quantity: "1", price: "6000" },
		],
		currency: "INR",
		paper: "A4",
		taxName: "GST",
		tax: "18",
		totalLabel: "Total",
		notesLabel: "Terms",
		notes: "50% advance on acceptance, balance on delivery.\nWork outside the items above is quoted separately.",
		signatures: ["Prepared by", "Accepted by (name, signature, date)"],
	},
	"purchase-order": {
		headings: ["Purchase Order"],
		numberLabel: "PO number",
		number: "PO-0001",
		date2: { label: "Deliver by", days: 21 },
		from: { label: "Buyer", name: "Your business name", details: "Billing address\npurchasing@example.com" },
		to: { label: "Supplier", name: "Supplier name", details: "Supplier address" },
		other: "Ship to",
		extras: [
			{ key: "Payment terms", label: "Payment terms", value: "Net 30" },
			{ key: "Shipping method", label: "Shipping method (optional)", value: "" },
			{ key: "Supplier quote", label: "Supplier quote number (optional)", value: "" },
		],
		lines: "priced",
		codeLabel: "Item code",
		items: [
			{ description: "Steel bracket, 90 mm", code: "BR-90", quantity: "120", price: "1.85" },
			{ description: "M6 bolt set", code: "M6-SET", quantity: "40", price: "4.20" },
		],
		currency: "USD",
		paper: "Letter",
		taxName: "Tax",
		tax: "0",
		charge: "Shipping",
		totalLabel: "Order total",
		notesLabel: "Instructions to the supplier",
		notes: "Quote the PO number on the delivery note and the invoice.",
		signatures: ["Authorised by (name, signature, date)"],
	},
	"proforma-invoice": {
		headings: ["Proforma Invoice"],
		numberLabel: "Proforma number",
		number: "PF-0001",
		date2: { label: "Valid until", days: 30 },
		from: { label: "Seller / exporter", name: "Your business name", details: "Street address\nCity, country\nemail@example.com" },
		to: { label: "Buyer / importer", name: "Buyer name", details: "Buyer address, country" },
		other: "Deliver to",
		extras: [
			{ key: "Delivery terms", label: "Delivery terms (Incoterms rule and place)", value: "" },
			{ key: "Country of origin", label: "Country of origin", value: "" },
			{ key: "Payment terms", label: "Payment terms", value: "100% advance by bank transfer" },
			{ key: "Weight", label: "Net / gross weight (optional)", value: "" },
		],
		lines: "priced",
		codeLabel: "HS code",
		items: [
			{ description: "Cotton tote bag, printed", code: "4202.92", quantity: "500", price: "2.40" },
			{ description: "Sample set", code: "", quantity: "2", price: "35" },
		],
		currency: "USD",
		paper: "A4",
		taxName: "Tax",
		tax: "0",
		charge: "Freight and insurance",
		totalLabel: "Proforma total",
		notesLabel: "Notes and bank details",
		notes: "",
		signatures: ["For the seller (name, signature, date)"],
		footnote: "This is a proforma invoice, sent before the sale is final. It is not a tax invoice and does not confirm that goods were supplied.",
	},
	"credit-note": {
		headings: ["Credit Note", "Credit Memo"],
		numberLabel: "Credit note number",
		number: "CN-0001",
		from: { ...PRICED_SAMPLE_FROM, details: "Street address\nTax ID / GSTIN" },
		to: { label: "Credit to", name: "Customer name", details: "Customer address\nTax ID / GSTIN" },
		extras: [
			{ key: "Original invoice", label: "Original invoice number", value: "INV-0042" },
			{ key: "Invoice date", label: "Original invoice date", value: "", type: "date" },
			{
				key: "Reason",
				label: "Reason for the credit",
				value: "Goods returned",
				options: ["Goods returned", "Price overcharged", "Tax overcharged", "Quantity short", "Order cancelled", "Discount agreed later", "Other"],
			},
		],
		lines: "priced",
		items: [{ description: "Desk lamp, returned unused", quantity: "2", price: "38" }],
		currency: "USD",
		paper: "Letter",
		taxName: "Tax",
		tax: "10",
		totalLabel: "Credit total",
		notesLabel: "Notes",
		notes: "This amount will be set against your next invoice.",
		signatures: ["Authorised signatory"],
	},
	"packing-slip": {
		headings: ["Packing Slip", "Packing List", "Delivery Note"],
		numberLabel: "Packing slip number",
		number: "PS-0001",
		from: { label: "Shipped from", name: "Your business name", details: "Warehouse address" },
		to: { label: "Ship to", name: "Customer name", details: "Delivery address" },
		extras: [
			{ key: "Order number", label: "Order number", value: "SO-1187" },
			{ key: "Carrier", label: "Carrier (optional)", value: "" },
			{ key: "Tracking number", label: "Tracking number (optional)", value: "" },
			{ key: "Packages", label: "Number of packages", value: "2" },
			{ key: "Total weight", label: "Total weight (optional)", value: "" },
		],
		lines: "packing",
		codeLabel: "SKU",
		items: [
			{ description: "Ceramic mug, blue", code: "MUG-BL", ordered: "24", quantity: "24" },
			{ description: "Ceramic mug, white", code: "MUG-WH", ordered: "12", quantity: "8" },
		],
		currency: "USD",
		paper: "Letter",
		taxName: "",
		tax: "0",
		totalLabel: "",
		notesLabel: "Note to the customer",
		notes: "Please check the contents and report missing or damaged items within 7 days.",
		signatures: ["Packed by", "Received by (name, date)"],
	},
	"expense-report": {
		headings: ["Expense Report", "Expense Claim"],
		numberLabel: "Report number",
		number: "EXP-0001",
		from: { label: "Employee", name: "Your name", details: "Department or employee ID" },
		to: { label: "Submitted to", name: "Finance department", details: "Company name" },
		extras: [
			{ key: "Purpose", label: "Business purpose", value: "Client visit" },
			{ key: "Period from", label: "Period from", value: "", type: "date" },
			{ key: "Period to", label: "Period to", value: "", type: "date" },
		],
		lines: "expense",
		items: [
			{ description: "Airport taxi", category: "Travel", price: "28.50" },
			{ description: "Hotel, 2 nights", category: "Accommodation", price: "236" },
			{ description: "Client dinner, 3 people", category: "Meals", price: "76.50" },
		],
		currency: "USD",
		paper: "Letter",
		taxName: "",
		tax: "0",
		paid: "Advance already received",
		totalLabel: "Total expenses",
		notesLabel: "Notes",
		notes: "Receipts attached for every item.",
		signatures: ["Employee (signature, date)", "Approved by (signature, date)"],
	},
	"invoice-hours": {
		headings: ["Invoice", "Tax Invoice"],
		numberLabel: "Invoice number",
		number: "INV-0001",
		date2: { label: "Payment due date", days: 30 },
		from: { label: "", name: "Your name or business", details: "Street address\nemail@example.com\nTax ID (if you have one)" },
		to: { label: "Bill to", name: "Client name", details: "Client address" },
		extras: [{ key: "Project", label: "Project or job (optional)", value: "Website redesign" }],
		lines: "hours",
		items: [
			{ description: "Kick-off call and notes", hours: "1:30" },
			{ description: "Homepage layout", hours: "09:15-13:00" },
			{ description: "Revisions", hours: "2.25" },
		],
		currency: "USD",
		paper: "Letter",
		taxName: "Tax",
		tax: "0",
		totalLabel: "Total due",
		notesLabel: "Payment details",
		notes: "Bank transfer: your bank and account number\nPlease quote the invoice number.",
		signatures: [],
	},
};

export type HourRounding = "none" | "6" | "15" | "15up";

export const HOUR_ROUNDING: { value: HourRounding; label: string }[] = [
	{ value: "none", label: "No rounding" },
	{ value: "6", label: "Nearest 6 minutes (0.1 h)" },
	{ value: "15", label: "Nearest 15 minutes" },
	{ value: "15up", label: "Up to the next 15 minutes" },
];

export interface DocState {
	kind: DocKind;
	heading: string;
	number: string;
	date: string;
	date2: string;
	logo: string;
	fromName: string;
	fromDetails: string;
	toName: string;
	toDetails: string;
	other: string;
	extras: Record<string, string>;
	items: DocItem[];
	currency: DocCurrency;
	paper: PaperSize;
	discount: string;
	taxName: string;
	tax: string;
	charge: string;
	/** Empty means the full amount was paid (receipt) or no advance was taken (expenses). */
	paid: string;
	hourlyRate: string;
	hourRounding: HourRounding;
	notes: string;
}

export function blankItem(id: number, part: Partial<DocItem> = {}): DocItem {
	return { id, description: "", code: "", quantity: "1", price: "", date: "", category: "Travel", ordered: "1", hours: "", ...part };
}

/** Starting values. Dates stay empty until the browser fills them in, so server and client render the same page. */
export function initialDocState(kind: DocKind, today?: Date): DocState {
	const config = DOC_KINDS[kind];
	const date = today ? isoDate(today) : "";
	return {
		kind,
		heading: config.headings[0],
		number: config.number,
		date,
		date2: today && config.date2 ? isoDate(today, config.date2.days) : "",
		logo: "",
		fromName: config.from.name,
		fromDetails: config.from.details,
		toName: config.to.name,
		toDetails: config.to.details,
		other: "",
		extras: Object.fromEntries(config.extras.map((e) => [e.key, e.value])),
		items: config.items.map((item, index) => blankItem(index + 1, { date, ...item })),
		currency: config.currency,
		paper: config.paper,
		discount: "",
		taxName: config.taxName,
		tax: config.tax,
		charge: "",
		paid: "",
		hourlyRate: "60",
		hourRounding: "none",
		notes: config.notes,
	};
}

/** Minutes worked from "7.5", "7:30" or "09:00-17:30" (an end before the start runs past midnight). */
export function parseMinutes(raw: string): number | null {
	const text = raw.trim();
	const clock = (value: string): number | null => {
		const match = /^(\d{1,2}):([0-5]\d)$/.exec(value.trim());
		if (!match || Number(match[1]) > 24) return null;
		return Number(match[1]) * 60 + Number(match[2]);
	};
	const range = /^(\d{1,2}:\d{2})\s*(?:-|–|to)\s*(\d{1,2}:\d{2})$/i.exec(text);
	if (range) {
		const start = clock(range[1]);
		const end = clock(range[2]);
		if (start === null || end === null) return null;
		return end >= start ? end - start : end - start + 1440;
	}
	const duration = /^(\d{1,4}):([0-5]\d)$/.exec(text);
	if (duration) return Number(duration[1]) * 60 + Number(duration[2]);
	const decimal = readNumber(text);
	return decimal !== null && decimal >= 0 ? decimal * 60 : null;
}

export function roundMinutes(minutes: number, rule: HourRounding): number {
	if (rule === "6") return Math.round(roundTo(minutes / 6, 6)) * 6;
	if (rule === "15") return Math.round(roundTo(minutes / 15, 6)) * 15;
	if (rule === "15up") return Math.ceil(roundTo(minutes / 15, 6)) * 15;
	return minutes;
}

/** Rows copied from a spreadsheet (tabs), a CSV line or "description | quantity | price". */
export function parsePastedRows(text: string, mode: LineMode): Partial<DocItem>[] {
	const rows: Partial<DocItem>[] = [];
	for (const line of text.split(/\r?\n/)) {
		if (!line.trim()) continue;
		const separator = line.includes("\t") ? "\t" : line.includes("|") ? "|" : ",";
		const cells = line.split(separator).map((c) => c.trim());
		if (mode === "hours") {
			if (cells.length === 2) rows.push({ description: cells[0], hours: cells[1] });
			else if (cells.length >= 3) rows.push({ date: toIso(cells[0]), description: cells[1], hours: cells[2] });
		} else if (mode === "expense") {
			if (cells.length === 2) rows.push({ description: cells[0], price: stripCurrency(cells[1]) });
			else if (cells.length >= 3) rows.push({ date: toIso(cells[0]), description: cells[1], price: stripCurrency(cells[2]) });
		} else if (mode === "packing") {
			if (cells.length >= 2) rows.push({ description: cells[0], ordered: cells[1], quantity: cells[2] ?? cells[1] });
		} else if (cells.length >= 3) {
			rows.push({ description: cells[0], quantity: cells[1], price: stripCurrency(cells[2]) });
		} else if (cells.length === 2) {
			rows.push({ description: cells[0], quantity: "1", price: stripCurrency(cells[1]) });
		}
	}
	return rows;
}

function stripCurrency(cell: string): string {
	return cell.replace(/[^\d.,-]/g, "");
}

function toIso(cell: string): string {
	return /^\d{4}-\d{2}-\d{2}$/.test(cell) ? cell : "";
}

export interface DocTotals {
	subtotal: number;
	discount: number;
	tax: number;
	charge: number;
	total: number;
	/** Null when the document does not ask for a payment or an advance. */
	paid: number | null;
	balance: number;
	hours: number;
}

export interface BuiltDocument {
	model: DocModel;
	totals: DocTotals;
	problems: string[];
}

export function isBill(state: DocState): boolean {
	return state.kind === "receipt" && state.heading === "Bill";
}

export function buildDocument(state: DocState): BuiltDocument {
	const config = DOC_KINDS[state.kind];
	const problems: string[] = [];
	const digits = currencyDigits(state.currency);
	const money = (value: number) => formatMoney(value, state.currency);
	const plain = (value: number) => money(value).replace(/^[^\d-]+/, "");
	const read = (raw: string, label: string, max = Number.POSITIVE_INFINITY): number => {
		if (!raw.trim()) return 0;
		const value = readNumber(raw);
		if (value === null || value < 0 || value > max) {
			problems.push(max === 100 ? `${label} must be between 0 and 100.` : `${label} must be a number of zero or more.`);
			return 0;
		}
		return value;
	};

	if (!state.number.trim()) problems.push(`Enter the ${config.numberLabel.toLowerCase()}.`);
	if (!state.date) problems.push("Choose the date.");
	if (!state.fromName.trim()) problems.push(`Enter the name under ${config.from.label || "Your details"}.`);
	if (!state.toName.trim() && state.kind !== "receipt") problems.push(`Enter the name under ${config.to.label}.`);
	const usesDate2 = Boolean(config.date2) && (state.kind !== "receipt" || isBill(state));
	if (usesDate2 && state.date2 && state.date && state.date2 < state.date) problems.push(`${config.date2?.label} is before the document date.`);

	const hasCode = Boolean(config.codeLabel) && state.items.some((i) => i.code.trim());
	const code = hasCode ? [{ label: config.codeLabel as string, width: 13 }] : [];
	const right = "right" as const;
	let columns: DocColumn[] = [];
	const rows: string[][] = [];
	let subtotal = 0;
	let hours = 0;
	let units = 0;
	let orderedUnits = 0;
	const byCategory = new Map<string, number>();

	state.items.forEach((item, index) => {
		const line = `Line ${index + 1}`;
		if (!item.description.trim()) problems.push(`${line}: enter a description.`);
		const codeCell = hasCode ? [item.code] : [];
		if (config.lines === "packing") {
			const shipped = readNumber(item.quantity);
			const ordered = readNumber(item.ordered);
			if (shipped === null || shipped < 0) problems.push(`${line}: enter the quantity shipped (0 or more).`);
			if (ordered === null || ordered < 0) problems.push(`${line}: enter the quantity ordered.`);
			const s = Math.max(0, shipped ?? 0);
			const o = Math.max(0, ordered ?? 0);
			units += s;
			orderedUnits += o;
			rows.push([...codeCell, item.description, formatQuantity(o), formatQuantity(s), o > s ? formatQuantity(o - s) : "0"]);
			return;
		}
		if (config.lines === "expense") {
			const value = readNumber(item.price);
			if (value === null || value < 0) problems.push(`${line}: enter an amount.`);
			const amount = roundTo(Math.max(0, value ?? 0), digits);
			subtotal += amount;
			byCategory.set(item.category, roundTo((byCategory.get(item.category) ?? 0) + amount, digits));
			rows.push([formatDocDate(item.date), item.category, item.description, plain(amount)]);
			return;
		}
		if (config.lines === "hours") {
			const minutes = parseMinutes(item.hours);
			if (minutes === null) problems.push(`${line}: write the time as 7.5, 7:30 or 09:00-17:30.`);
			const worked = roundMinutes(minutes ?? 0, state.hourRounding) / 60;
			const rate = readNumber(state.hourlyRate) ?? 0;
			const amount = roundTo(worked * rate, digits);
			hours += worked;
			subtotal += amount;
			rows.push([formatDocDate(item.date), item.description, worked.toFixed(2), plain(rate), plain(amount)]);
			return;
		}
		const quantity = readNumber(item.quantity);
		const price = readNumber(item.price);
		if (quantity === null || quantity <= 0) problems.push(`${line}: the quantity must be above zero.`);
		if (price === null || price < 0) problems.push(`${line}: enter a price of zero or more.`);
		const amount = roundTo(Math.max(0, quantity ?? 0) * Math.max(0, price ?? 0), digits);
		subtotal += amount;
		rows.push([String(index + 1), ...codeCell, item.description, formatQuantity(Math.max(0, quantity ?? 0)), plain(Math.max(0, price ?? 0)), plain(amount)]);
	});
	if (config.lines === "hours" && (readNumber(state.hourlyRate) ?? -1) < 0) problems.push("Enter an hourly rate of zero or more.");

	if (config.lines === "packing") {
		columns = [
			...code,
			{ label: "Description", width: 44 },
			{ label: "Ordered", width: 12, align: right },
			{ label: "Shipped", width: 12, align: right },
			{ label: "To follow", width: 12, align: right },
		];
	} else if (config.lines === "expense") {
		columns = [
			{ label: "Date", width: 16 },
			{ label: "Category", width: 20 },
			{ label: "Description", width: 46 },
			{ label: "Amount", width: 18, align: right },
		];
	} else if (config.lines === "hours") {
		columns = [
			{ label: "Date", width: 16 },
			{ label: "Work done", width: 44 },
			{ label: "Hours", width: 10, align: right },
			{ label: "Rate", width: 14, align: right },
			{ label: "Amount", width: 16, align: right },
		];
	} else {
		columns = [
			{ label: "#", width: 5 },
			...code,
			{ label: "Description", width: 44 },
			{ label: "Qty", width: 11, align: right },
			{ label: "Unit price", width: 16, align: right },
			{ label: "Amount", width: 17, align: right },
		];
	}

	subtotal = roundTo(subtotal, digits);
	const priced = config.lines === "priced" || config.lines === "hours";
	const discountPct = priced ? read(state.discount, "Discount", 100) : 0;
	const taxPct = priced ? read(state.tax, `${state.taxName.trim() || "Tax"} rate`, 100) : 0;
	const discount = roundTo((subtotal * discountPct) / 100, digits);
	const tax = roundTo(((subtotal - discount) * taxPct) / 100, digits);
	const charge = config.charge ? roundTo(read(state.charge, config.charge), digits) : 0;
	const total = roundTo(subtotal - discount + tax + charge, digits);

	let paid: number | null = null;
	if (config.paid) {
		if (state.paid.trim()) paid = roundTo(read(state.paid, config.paid), digits);
		else paid = state.kind === "receipt" && !isBill(state) ? total : 0;
	}
	const balance = roundTo(total - (paid ?? 0), digits);

	const lineTotals: DocTotal[] = [];
	if (config.lines === "packing") {
		lineTotals.push({ label: "Units ordered", value: formatQuantity(orderedUnits) });
		lineTotals.push({ label: "Units shipped", value: formatQuantity(units), strong: true });
	} else {
		if (config.lines === "hours") lineTotals.push({ label: "Total hours", value: hours.toFixed(2) });
		if (discount || tax || charge) lineTotals.push({ label: "Subtotal", value: money(subtotal) });
		if (discount) lineTotals.push({ label: `Discount (${formatQuantity(discountPct)}%)`, value: `-${money(discount)}` });
		if (tax) lineTotals.push({ label: `${state.taxName.trim() || "Tax"} (${formatQuantity(taxPct)}%)`, value: money(tax) });
		if (charge) lineTotals.push({ label: config.charge as string, value: money(charge) });
		const showBalance = paid !== null && (state.kind === "receipt" || paid > 0);
		lineTotals.push({ label: config.totalLabel, value: money(total), strong: !showBalance });
		if (showBalance && paid !== null) {
			if (state.kind === "expense-report") {
				lineTotals.push({ label: "Less advance received", value: `-${money(paid)}` });
				lineTotals.push({ label: balance >= 0 ? "Due to employee" : "To be returned by employee", value: money(Math.abs(balance)), strong: true });
			} else if (isBill(state) && paid === 0) {
				lineTotals.push({ label: "Amount due", value: money(balance), strong: true });
			} else {
				lineTotals.push({ label: "Amount paid", value: money(paid), strong: balance <= 0 });
				if (balance > 0) lineTotals.push({ label: "Balance due", value: money(balance), strong: true });
				if (balance < 0) lineTotals.push({ label: "Change given", value: money(-balance) });
			}
		}
	}

	const meta: [string, string][] = [
		["No.", state.number.trim()],
		["Date", formatDocDate(state.date)],
	];
	if (usesDate2 && state.date2) meta.push([config.date2?.label ?? "", formatDocDate(state.date2)]);
	for (const extra of config.extras) {
		const raw = (state.extras[extra.key] ?? "").trim();
		if (!raw) continue;
		if (extra.key === "Payment method" && isBill(state) && paid === 0) continue;
		if (extra.key === "Period from" || extra.key === "Period to") continue;
		meta.push([extra.key, extra.type === "date" ? formatDocDate(raw) : raw]);
	}
	if (state.kind === "expense-report") {
		const from = formatDocDate(state.extras["Period from"] ?? "");
		const to = formatDocDate(state.extras["Period to"] ?? "");
		if (from || to) meta.push(["Period", from && to ? `${from} to ${to}` : from || to]);
	}
	if (state.kind === "credit-note" && !(state.extras["Original invoice"] ?? "").trim()) problems.push("Enter the number of the invoice this credit note corrects.");

	return {
		model: {
			title: state.heading,
			logo: state.logo || undefined,
			from: { label: config.from.label, name: state.fromName, details: state.fromDetails },
			parties: [
				...(state.toName.trim() || state.toDetails.trim()
					? [{ label: isBill(state) ? "Bill to" : config.to.label, name: state.toName, details: state.toDetails }]
					: []),
				...(config.other && state.other.trim() ? [{ label: config.other, name: "", details: state.other }] : []),
			],
			meta,
			items: { columns, rows },
			totals: lineTotals,
			summary:
				config.lines === "expense" && byCategory.size > 1
					? {
							title: "By category",
							columns: [
								{ label: "Category", width: 70 },
								{ label: "Amount", width: 30, align: right },
							],
							rows: [...byCategory].sort((a, b) => b[1] - a[1]).map(([name, value]) => [name, plain(value)]),
						}
					: undefined,
			blocks: [{ title: config.notesLabel, text: state.notes }],
			signatures: config.signatures,
			footnote: config.footnote,
		},
		totals: { subtotal, discount, tax, charge, total, paid, balance, hours: roundTo(hours, 4) },
		problems,
	};
}
