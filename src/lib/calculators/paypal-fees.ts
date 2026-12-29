import { roundTo } from "./daily-money";

export interface PaypalRate {
	id: string;
	label: string;
	percent: number;
	fixed: number;
}

export interface PaypalSchedule {
	id: "us" | "uk";
	label: string;
	currency: string;
	/** Date printed on PayPal's own fee schedule. */
	updated: string;
	rates: PaypalRate[];
	buyers: { id: string; label: string; extraPercent: number }[];
}

/** Day the two schedules below were read. */
export const PAYPAL_CHECKED = "29 December 2026";

// Copied from PayPal's published merchant fee schedules:
// US: paypalobjects.com/marketing/ua/pdf/US/us-merchant-fees-23-november-2026.pdf
//     (the schedule dated 11 January 2027 lists the same figures)
// UK: paypalobjects.com/marketing/ua/pdf/UK/uk-merchant-fees-01-october-2026.pdf
export const PAYPAL_SCHEDULES: PaypalSchedule[] = [
	{
		id: "us",
		label: "United States (USD)",
		currency: "USD",
		updated: "23 November 2026",
		rates: [
			{ id: "checkout", label: "PayPal or Venmo checkout, invoices", percent: 3.49, fixed: 0.49 },
			{ id: "goods", label: "Goods and Services payment", percent: 2.99, fixed: 0 },
			{ id: "card", label: "Standard credit and debit card payments", percent: 2.99, fixed: 0.49 },
			{ id: "later", label: "Pay Later options", percent: 4.99, fixed: 0.49 },
			{ id: "qr", label: "QR code in person", percent: 2.29, fixed: 0.09 },
			{ id: "micro", label: "Micropayments (by application)", percent: 4.99, fixed: 0.09 },
		],
		buyers: [
			{ id: "home", label: "In the United States", extraPercent: 0 },
			{ id: "abroad", label: "In another country", extraPercent: 1.5 },
		],
	},
	{
		id: "uk",
		label: "United Kingdom (GBP)",
		currency: "GBP",
		updated: "1 October 2026",
		rates: [
			{ id: "standard", label: "Most sales (checkout, invoices)", percent: 2.9, fixed: 0.3 },
			{ id: "card", label: "Card, buyer without PayPal account", percent: 1.2, fixed: 0.3 },
			{ id: "later", label: "Buy Now Pay Later", percent: 3.9, fixed: 0.3 },
			{ id: "qr", label: "QR code, 10.01 and above", percent: 1.5, fixed: 0.1 },
			{ id: "qr-small", label: "QR code, 10.00 and below", percent: 2, fixed: 0.05 },
		],
		buyers: [
			{ id: "home", label: "In the UK, Jersey, Guernsey or Isle of Man", extraPercent: 0 },
			{ id: "eea", label: "In the EEA", extraPercent: 1.29 },
			{ id: "abroad", label: "Anywhere else", extraPercent: 1.99 },
		],
	},
];

export interface FeeResult {
	fee: number;
	net: number;
	effectivePercent: number;
}

/** Percent of the whole payment, postage and tax included, plus the fixed fee. */
export function feeOn(amount: number, percent: number, fixed: number): FeeResult {
	const fee = roundTo((amount * percent) / 100 + fixed);
	return { fee, net: roundTo(amount - fee), effectivePercent: amount > 0 ? (fee / amount) * 100 : 0 };
}

/** Smallest charge that leaves at least `net` after the fee. */
export function chargeFor(net: number, percent: number, fixed: number): number {
	let charge = roundTo((net + fixed) / (1 - percent / 100));
	while (feeOn(charge, percent, fixed).net < net) charge = roundTo(charge + 0.01);
	while (charge > 0.01 && feeOn(roundTo(charge - 0.01), percent, fixed).net >= net) charge = roundTo(charge - 0.01);
	return charge;
}
