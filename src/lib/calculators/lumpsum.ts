// Lump sum projection, plus the currency helpers shared with the SWP calculator.
// Every rate here is an effective annual rate: 12% means ₹100 becomes ₹112 after
// twelve months. The monthly SIP comparison uses the matching monthly rate,
// (1 + r)^(1/12) - 1, so both sides grow by the same amount in a year.

/* ------------------------------------------------------------------ */
/* Money                                                               */
/* ------------------------------------------------------------------ */

export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP";

export const CURRENCIES: Record<CurrencyCode, { symbol: string; locale: string; label: string }> = {
	INR: { symbol: "₹", locale: "en-IN", label: "₹ Indian rupee" },
	USD: { symbol: "$", locale: "en-US", label: "$ US dollar" },
	EUR: { symbol: "€", locale: "en-IE", label: "€ Euro" },
	GBP: { symbol: "£", locale: "en-GB", label: "£ Pound sterling" },
};

/** Largest amount the calculators accept: ₹10 lakh crore, or 10 trillion. */
export const MAX_AMOUNT = 1e13;

const formatters = new Map<CurrencyCode, Intl.NumberFormat>();

/** Whole currency units with the grouping of that currency: ₹12,34,567 or $1,234,567. */
export function formatMoney(value: number, currency: CurrencyCode): string {
	let formatter = formatters.get(currency);
	if (!formatter) {
		formatter = new Intl.NumberFormat(CURRENCIES[currency].locale, {
			style: "currency",
			currency,
			maximumFractionDigits: 0,
		});
		formatters.set(currency, formatter);
	}
	// Adding 0 turns -0 into 0, which would otherwise print as "-₹0".
	return formatter.format(Math.round(value) + 0);
}

const INDIAN_UNITS = [
	{ size: 1e12, word: "lakh crore", short: "L Cr" },
	{ size: 1e7, word: "crore", short: "Cr" },
	{ size: 1e5, word: "lakh", short: "L" },
	{ size: 1e3, word: "thousand", short: "K" },
];
const WESTERN_UNITS = [
	{ size: 1e12, word: "trillion", short: "T" },
	{ size: 1e9, word: "billion", short: "B" },
	{ size: 1e6, word: "million", short: "M" },
	{ size: 1e3, word: "thousand", short: "K" },
];

function scale(value: number, currency: CurrencyCode, digits: number) {
	const units = currency === "INR" ? INDIAN_UNITS : WESTERN_UNITS;
	const abs = Math.abs(value);
	for (let u = 0; u < units.length; u++) {
		const unit = units[u];
		if (abs < unit.size) {
			// 99,99,999 rounds to 100 lakh, which should read 1 crore.
			const below = units[u + 1];
			if (below && Number((abs / below.size).toFixed(digits)) * below.size >= unit.size) {
				return { text: "1", unit };
			}
			continue;
		}
		return { text: String(Number((abs / unit.size).toFixed(digits))), unit };
	}
	return null;
}

/** "₹50 lakh", "₹1.25 crore", "$1.5 million". Amounts under one lakh (or one million) stay in digits. */
export function moneyInWords(value: number, currency: CurrencyCode): string {
	const scaled = Math.abs(value) < (currency === "INR" ? 1e5 : 1e6) ? null : scale(value, currency, 2);
	if (!scaled) return formatMoney(value, currency);
	return `${value < 0 ? "-" : ""}${CURRENCIES[currency].symbol}${scaled.text} ${scaled.unit.word}`;
}

/** Short axis label: ₹50L, ₹1.5Cr, $200K. */
export function moneyAxisLabel(value: number, currency: CurrencyCode): string {
	const scaled = scale(value, currency, 2);
	const symbol = CURRENCIES[currency].symbol;
	if (!scaled) return `${symbol}${Number(value.toFixed(2))}`;
	return `${value < 0 ? "-" : ""}${symbol}${scaled.text}${scaled.unit.short}`;
}

const AMOUNT_WORDS: Record<string, number> = {
	k: 1e3,
	thousand: 1e3,
	l: 1e5,
	lac: 1e5,
	lacs: 1e5,
	lakh: 1e5,
	lakhs: 1e5,
	cr: 1e7,
	crore: 1e7,
	crores: 1e7,
	m: 1e6,
	million: 1e6,
};

/** Reads "50,00,000", "₹50 lakh", "1.2cr" or "2 million". Returns NaN for anything else. */
export function parseAmount(text: string): number {
	const match = /^[₹$€£]?\s*(\d[\d,]*(?:\.\d*)?|\.\d+)\s*([a-z]*)$/i.exec(text.trim());
	if (!match) return Number.NaN;
	const unit = match[2].toLowerCase();
	const multiplier = unit === "" ? 1 : AMOUNT_WORDS[unit];
	if (multiplier === undefined) return Number.NaN;
	return Number(match[1].replace(/,/g, "")) * multiplier;
}

/** Reads a plain number such as "12" or "7.5". Returns NaN for blank or mixed text. */
export function parsePlainNumber(text: string): number {
	const trimmed = text.trim();
	return /^-?(\d+\.?\d*|\.\d+)$/.test(trimmed) ? Number(trimmed) : Number.NaN;
}

/** Saves text as a CSV file. Call it from a click handler only. */
export function downloadCsv(fileName: string, text: string): void {
	const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
	const link = document.createElement("a");
	link.href = url;
	link.download = fileName;
	document.body.appendChild(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ------------------------------------------------------------------ */
/* Lump sum                                                            */
/* ------------------------------------------------------------------ */

/** Percent a year to the monthly rate that compounds to it over twelve months. */
export function effectiveMonthlyRate(annualPercent: number): number {
	return (1 + annualPercent / 100) ** (1 / 12) - 1;
}

export function futureValue(principal: number, annualPercent: number, months: number): number {
	return principal * (1 + annualPercent / 100) ** (months / 12);
}

/** The lump sum needed now to reach `target` after `months`. */
export function presentValueForTarget(target: number, annualPercent: number, months: number): number {
	return target / (1 + annualPercent / 100) ** (months / 12);
}

/** What a future amount buys in today's prices. */
export function toTodaysMoney(amount: number, inflationPercent: number, months: number): number {
	return amount / (1 + inflationPercent / 100) ** (months / 12);
}

/** Yearly growth left after inflation, as a percentage (the Fisher relation). */
export function realReturnPercent(annualPercent: number, inflationPercent: number): number {
	return ((1 + annualPercent / 100) / (1 + inflationPercent / 100) - 1) * 100;
}

/** Years to double at a constant rate, or null when the money never doubles. */
export function doublingYears(annualPercent: number): number | null {
	return annualPercent > 0 ? Math.log(2) / Math.log(1 + annualPercent / 100) : null;
}

/** Value after `months` of investing 1 at the start of every month. */
export function sipFactor(annualPercent: number, months: number): number {
	const i = effectiveMonthlyRate(annualPercent);
	if (Math.abs(i) < 1e-12) return months;
	return (((1 + i) ** months - 1) / i) * (1 + i);
}

export interface LumpsumRow {
	/** Whole months since the investment. The last row can fall inside a year. */
	months: number;
	value: number;
	growthInPeriod: number;
	totalGrowth: number;
	todaysMoney: number;
}

export interface LumpsumResult {
	principal: number;
	futureValue: number;
	gain: number;
	todaysMoney: number;
	realReturnPercent: number;
	doublingYears: number | null;
	sip: {
		monthly: number;
		futureValue: number;
		gain: number;
		/** Lump sum value minus SIP value. */
		difference: number;
		/** Monthly SIP that would reach the lump sum's final value. */
		monthlyToMatch: number;
	};
	rows: LumpsumRow[];
}

export function calculateLumpsum(
	principal: number,
	annualPercent: number,
	months: number,
	inflationPercent: number,
): LumpsumResult {
	const final = futureValue(principal, annualPercent, months);
	const factor = sipFactor(annualPercent, months);
	const monthly = principal / months;
	const sipValue = monthly * factor;

	const rows: LumpsumRow[] = [];
	let previous = principal;
	for (let m = Math.min(12, months); ; m = Math.min(m + 12, months)) {
		const value = futureValue(principal, annualPercent, m);
		rows.push({
			months: m,
			value,
			growthInPeriod: value - previous,
			totalGrowth: value - principal,
			todaysMoney: toTodaysMoney(value, inflationPercent, m),
		});
		previous = value;
		if (m >= months) break;
	}

	return {
		principal,
		futureValue: final,
		gain: final - principal,
		todaysMoney: toTodaysMoney(final, inflationPercent, months),
		realReturnPercent: realReturnPercent(annualPercent, inflationPercent),
		doublingYears: doublingYears(annualPercent),
		sip: {
			monthly,
			futureValue: sipValue,
			gain: sipValue - principal,
			difference: final - sipValue,
			monthlyToMatch: final / factor,
		},
		rows,
	};
}

/**
 * Lump sum against a monthly SIP of the same total when the first year brings
 * `firstYearPercent` instead of the usual return. Both follow the same monthly path.
 */
export function compareWithFirstYear(
	principal: number,
	annualPercent: number,
	months: number,
	firstYearPercent: number,
): { lumpsum: number; sip: number } {
	const first = effectiveMonthlyRate(firstYearPercent);
	const later = effectiveMonthlyRate(annualPercent);
	let lumpsum = principal;
	let sip = 0;
	for (let month = 1; month <= months; month++) {
		const growth = 1 + (month <= 12 ? first : later);
		lumpsum *= growth;
		sip = (sip + principal / months) * growth;
	}
	return { lumpsum, sip };
}

/** Return rates around the visitor's own rate, lowest first. */
export function nearbyRates(annualPercent: number): number[] {
	return [-6, -4, -2, 0, 2, 4].map((step) => Number((annualPercent + step).toFixed(4)));
}

/** "10 years", "2 years 6 months", "7 months". */
export function describeMonths(months: number): string {
	const y = Math.floor(months / 12);
	const m = months % 12;
	const parts: string[] = [];
	if (y > 0) parts.push(`${y} ${y === 1 ? "year" : "years"}`);
	if (m > 0 || y === 0) parts.push(`${m} ${m === 1 ? "month" : "months"}`);
	return parts.join(" ");
}

/** Yearly table as CSV. Amounts have two decimals and no currency symbol, so spreadsheets read them as numbers. */
export function lumpsumCsv(result: LumpsumResult, currency: CurrencyCode): string {
	const lines = [
		["Months", `Value (${currency})`, `Growth in period (${currency})`, `Total growth (${currency})`, `Value in today's money (${currency})`],
		...result.rows.map((row) => [
			String(row.months),
			row.value.toFixed(2),
			row.growthInPeriod.toFixed(2),
			row.totalGrowth.toFixed(2),
			row.todaysMoney.toFixed(2),
		]),
	];
	return `${lines.map((line) => line.join(",")).join("\r\n")}\r\n`;
}
