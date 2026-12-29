/** Money helpers shared by the business document tools. */

export const DOC_CURRENCIES = ["USD", "EUR", "GBP", "INR", "CAD", "AUD", "SGD", "AED", "NZD", "JPY", "CHF", "SEK", "PLN", "BRL", "ZAR"] as const;
export type DocCurrency = (typeof DOC_CURRENCIES)[number];

/** Rounds half up to `digits` decimals without the usual 1.005 floating-point slip. */
export function roundTo(value: number, digits = 2): number {
	if (!Number.isFinite(value)) return 0;
	const factor = 10 ** digits;
	const scaled = Number.parseFloat((Math.abs(value) * factor).toPrecision(15));
	const rounded = Math.round(scaled) / factor;
	return value < 0 && rounded !== 0 ? -rounded : rounded;
}

/** Yen has no minor unit, so its amounts are kept in whole yen. */
export function currencyDigits(currency: DocCurrency): number {
	return currency === "JPY" ? 0 : 2;
}

export function formatMoney(value: number, currency: DocCurrency): string {
	return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
		style: "currency",
		currency,
		minimumFractionDigits: currencyDigits(currency),
		maximumFractionDigits: currencyDigits(currency),
	})
		.format(value)
		.replace(/ /g, " ");
}

export function formatQuantity(value: number): string {
	return new Intl.NumberFormat("en-US", { maximumFractionDigits: 4 }).format(value);
}

/** Reads a typed number; blank or unreadable text gives null. Accepts 1,25,000 and 1,250.50. */
export function readNumber(text: string): number | null {
	const cleaned = text.trim().replace(/[, ]/g, "");
	if (!/^-?(\d+\.?\d*|\.\d+)$/.test(cleaned)) return null;
	const value = Number(cleaned);
	return Number.isFinite(value) ? value : null;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-12-29" becomes "29 Dec 2026", which reads the same in every country. */
export function formatDocDate(iso: string): string {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
	if (!match) return "";
	const month = MONTHS[Number(match[2]) - 1];
	return month ? `${Number(match[3])} ${month} ${match[1]}` : "";
}

/** Local calendar date as YYYY-MM-DD, `offset` days from `from`. */
export function isoDate(from: Date, offset = 0): string {
	const day = new Date(from.getFullYear(), from.getMonth(), from.getDate() + offset);
	const pad = (n: number) => String(n).padStart(2, "0");
	return `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
}
