/** Rent receipts: which periods to cover, what each one says and what still needs attention. */

import { escapeHtml } from "@/lib/files/print-frame";
import { daysBetween, longDate, parseIsoDate, toIsoDate } from "@/lib/writers/draft";

export type ReceiptEvery = 1 | 3 | 6 | 12;
export type PaymentMode = "UPI or bank transfer" | "Cheque" | "Cash";

export interface RentInput {
	tenant: string;
	landlord: string;
	pan: string;
	address: string;
	rent: string;
	/** YYYY-MM, first and last month. */
	from: string;
	to: string;
	every: ReceiptEvery;
	mode: PaymentMode;
	reference: string;
	/** Anything but INR prints the amount in digits and leaves out the Indian tax parts. */
	currency?: string;
	stampBox?: boolean;
}

export interface Receipt {
	number: number;
	period: string;
	months: number;
	amount: number;
	/** ISO date: the last day of the period. */
	date: string;
}

export const MAX_MONTHS = 36;

const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** Months since year 0, or null for anything that is not YYYY-MM. */
function monthIndex(value: string): number | null {
	const m = /^(\d{4})-(\d{2})$/.exec(value.trim());
	if (!m || Number(m[2]) < 1 || Number(m[2]) > 12 || Number(m[1]) < 1950) return null;
	return Number(m[1]) * 12 + Number(m[2]) - 1;
}

/** Calendar arithmetic in UTC only, so no time zone can move a receipt to the day before. */
const lastDay = (index: number) => toIsoDate(new Date(Date.UTC(Math.floor(index / 12), (index % 12) + 1, 0)));

export function parseRent(value: string): number | null {
	const cleaned = value.replace(/[₹,\s]/g, "");
	if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
	const amount = Number(cleaned);
	return amount > 0 && amount <= 1e9 ? amount : null;
}

export function buildReceipts(input: Pick<RentInput, "rent" | "from" | "to" | "every">): Receipt[] {
	const rent = parseRent(input.rent);
	const [from, to] = [monthIndex(input.from), monthIndex(input.to)];
	if (rent === null || from === null || to === null || to < from || to - from >= MAX_MONTHS) return [];
	const receipts: Receipt[] = [];
	for (let start = from; start <= to; start += input.every) {
		// The last receipt covers only the months that are left.
		const end = Math.min(start + input.every - 1, to);
		const months = end - start + 1;
		const [y1, y2] = [Math.floor(start / 12), Math.floor(end / 12)];
		receipts.push({
			number: receipts.length + 1,
			period: months === 1 ? `${LONG[start % 12]} ${y1}` : `${SHORT[start % 12]}${y1 === y2 ? "" : ` ${y1}`} to ${SHORT[end % 12]} ${y2}`,
			months,
			amount: Math.round(rent * months * 100) / 100,
			date: lastDay(end),
		});
	}
	return receipts;
}

const UNITS = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function below1000(n: number): string {
	const parts: string[] = [];
	if (n >= 100) parts.push(`${UNITS[Math.floor(n / 100)]} Hundred`);
	const rest = n % 100;
	if (rest >= 20) parts.push([TENS[Math.floor(rest / 10)], UNITS[rest % 10]].filter(Boolean).join(" "));
	else if (rest) parts.push(UNITS[rest]);
	return parts.join(" ");
}

/** "Rupees One Lakh Twenty Thousand Only", with paise when there are any. */
export function rupeesInWords(amount: number): string {
	const paise = Math.round(amount * 100);
	const whole = Math.floor(paise / 100);
	const rest = paise % 100;
	const parts: string[] = [];
	const crore = Math.floor(whole / 1e7);
	if (crore) parts.push(`${crore >= 1000 ? `${below1000(Math.floor(crore / 1000))} Thousand ${below1000(crore % 1000)}`.trim() : below1000(crore)} Crore`);
	const lakh = Math.floor(whole / 1e5) % 100;
	if (lakh) parts.push(`${below1000(lakh)} Lakh`);
	const thousand = Math.floor(whole / 1000) % 100;
	if (thousand) parts.push(`${below1000(thousand)} Thousand`);
	if (whole % 1000) parts.push(below1000(whole % 1000));
	return `Rupees ${parts.join(" ") || "Zero"}${rest ? ` and ${below1000(rest)} Paise` : ""} Only`;
}

/** Digits grouped the Indian way: 1,20,000. */
export function rupees(amount: number): string {
	const [whole, paise] = amount.toFixed(2).split(".");
	const grouped = whole.length > 3 ? `${whole.slice(0, -3).replace(/\B(?=(\d{2})+$)/g, ",")},${whole.slice(-3)}` : whole;
	return `₹${grouped}${paise === "00" ? "" : `.${paise}`}`;
}

/** PAN: five letters, four digits, one letter. The fourth letter gives the holder type (P for a person). */
export function panProblem(pan: string): string | null {
	const value = pan.trim().toUpperCase();
	if (!value) return null;
	return /^[A-Z]{3}[ABCFGHJLPT][A-Z]\d{4}[A-Z]$/.test(value) ? null : "This is not the shape of a PAN: five letters, four digits, one letter, for example ABCPE1234F.";
}

/** One rupee stamp above this amount: Indian Stamp Act 1899, Schedule I, article 53. */
export const STAMP_ABOVE = 5000;
export const needsStamp = (amount: number) => amount > STAMP_ABOVE;

/** Highest rent that falls in one financial year (April to March). */
export function highestYearlyRent(input: Pick<RentInput, "rent" | "from" | "to">): number {
	const rent = parseRent(input.rent);
	const [from, to] = [monthIndex(input.from), monthIndex(input.to)];
	if (rent === null || from === null || to === null || to < from) return 0;
	const months = new Map<number, number>();
	for (let i = from; i <= to; i++) {
		const year = Math.floor((i - 3) / 12);
		months.set(year, (months.get(year) ?? 0) + 1);
	}
	return Math.max(...months.values()) * rent;
}

export interface RentCheck {
	/** Stops the receipts from being made. */
	errors: Partial<Record<"rent" | "from" | "to" | "pan", string>>;
	/** Worth fixing, but the receipts can be printed. */
	notes: string[];
}

export function checkRent(input: RentInput, today = ""): RentCheck {
	const errors: RentCheck["errors"] = {};
	const notes: string[] = [];
	const [from, to] = [monthIndex(input.from), monthIndex(input.to)];
	if (parseRent(input.rent) === null) errors.rent = "Enter the monthly rent as a number above zero.";
	if (from === null) errors.from = "Choose the first month.";
	if (to === null) errors.to = "Choose the last month.";
	else if (from !== null && to < from) errors.to = "The last month is before the first one.";
	else if (from !== null && to - from >= MAX_MONTHS) errors.to = `Make at most ${MAX_MONTHS} months at a time.`;
	const isIndian = (input.currency ?? "INR") === "INR";
	const pan = isIndian ? panProblem(input.pan) : null;
	if (pan) errors.pan = pan;

	const missing = [
		[input.tenant, "your name"],
		[input.landlord, "the landlord's name"],
		[input.address, "the address of the property"],
	].filter(([value]) => !value.trim());
	if (missing.length) notes.push(`Still empty: ${missing.map(([, label]) => label).join(", ")}. A line is printed there to fill in by hand.`);
	const yearly = highestYearlyRent(input);
	if (isIndian && yearly > 100_000 && !input.pan.trim()) {
		notes.push(`The rent comes to ${rupees(yearly)} in one financial year. Above ₹1,00,000 the Income Tax Department asks the employee to give the landlord's PAN in Form 124.`);
	}
	const receipts = buildReceipts(input);
	const future = today && parseIsoDate(today) ? receipts.filter((r) => (daysBetween(today, r.date) ?? 0) > 0).length : 0;
	if (future) notes.push(`${future} of these receipts ${future === 1 ? "is" : "are"} dated after today. A landlord should sign a receipt only once the rent has been paid.`);
	return { errors, notes };
}

export function money(amount: number, currency = "INR"): string {
	if (currency === "INR") return rupees(amount);
	return amount.toLocaleString("en-GB", { style: "currency", currency, minimumFractionDigits: Number.isInteger(amount) ? 0 : 2 });
}

/** Look of a receipt, on screen and on paper. Three fit on an A4 sheet. */
export const RECEIPT_CSS = `
.rr{border:1px solid #333;padding:14px 18px;background:#fff;color:#111;font:13px/1.5 Arial,Helvetica,"Noto Sans","Noto Sans Devanagari",sans-serif;text-align:left;break-inside:avoid;overflow-wrap:anywhere}
.rr p{margin:0;color:inherit;font:inherit;letter-spacing:normal}
.rr .blank{display:inline-block;max-width:100%;border-bottom:1px solid #333}
.rr .top{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 16px;border-bottom:1px solid #333;padding-bottom:6px;margin-bottom:10px}
.rr .name{font-size:17px;font-weight:700}
.rr .side{text-align:right;font-size:12px}
.rr .line+.line{margin-top:6px}
.rr .foot{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:16px;margin-top:14px}
.rr .sign{width:190px;flex:none;text-align:center;font-size:11px}
.rr .sign i{display:block;height:44px;border-bottom:1px solid #333;margin-bottom:4px}
.rr .stamp{width:62px;height:62px;flex:none;border:1px dashed #666;font-size:10px;line-height:1.25;display:flex;align-items:center;justify-content:center;text-align:center;color:#444}
`;

export const RECEIPT_PRINT_CSS = `@page{size:A4;margin:12mm}${RECEIPT_CSS}.rr{margin:0 0 6mm;min-height:84mm;display:flex;flex-direction:column}.rr .foot{margin-top:auto}`;

export function receiptHtml(receipt: Receipt, input: RentInput): string {
	const blank = (value: string, width: number) => (value.trim() ? `<b>${escapeHtml(value.trim())}</b>` : `<span class="blank" style="width:${width}px">&nbsp;</span>`);
	const currency = input.currency ?? "INR";
	const isIndian = currency === "INR";
	const pan = input.pan.trim().toUpperCase();
	const paid = `Paid by ${input.mode === "UPI or bank transfer" ? "UPI or bank transfer" : input.mode.toLowerCase()}${input.reference.trim() ? `, reference ${escapeHtml(input.reference.trim())}` : ""}.`;
	const stamp = isIndian && input.stampBox !== false && needsStamp(receipt.amount) ? `<div class="stamp">₹1 revenue stamp</div>` : "";
	return `<div class="rr"><div class="top"><p class="name">Rent receipt</p><p class="side">No. ${receipt.number}<br>Date: ${longDate(receipt.date)}</p></div><p class="line">Received from ${blank(input.tenant, 180)} the sum of <b>${escapeHtml(money(receipt.amount, currency))}</b>${isIndian ? ` (${rupeesInWords(receipt.amount)})` : ""} as rent for <b>${receipt.period}</b>${receipt.months > 1 ? ` (${receipt.months} months)` : ""}.</p><p class="line">Property: ${blank(input.address, 300)}</p><p class="line">${paid}</p><div class="foot"><div><p>Landlord: ${blank(input.landlord, 150)}</p>${pan ? `<p>${isIndian ? "PAN" : "Tax ID"}: <b>${escapeHtml(pan)}</b></p>` : ""}</div>${stamp}<div class="sign"><i></i>Signature of landlord</div></div></div>`;
}
