// Reading and printing the numbers people type into the loan, savings and
// salary calculators. Each reader returns a value or a message, never both.

import { CURRENCIES, MAX_AMOUNT, parseAmount, parsePlainNumber, type CurrencyCode } from "./lumpsum";

export interface Reading {
	value: number;
	error: string | null;
}

interface AmountOptions {
	/** A blank field counts as zero. */
	optional?: boolean;
	/** Zero is accepted. Optional fields always accept it. */
	allowZero?: boolean;
	/** What the field holds, for the message: "an amount", "a price". */
	what?: string;
}

/** Reads "300000", "3,00,000", "₹3 lakh" or "1.2 million". */
export function readAmount(text: string, { optional = false, allowZero = false, what = "an amount" }: AmountOptions = {}): Reading {
	if (text.trim() === "" && optional) return { value: 0, error: null };
	const value = parseAmount(text);
	if (Number.isNaN(value)) return { value: 0, error: `Enter ${what} in digits, such as 25000 or 25,000.` };
	if (value === 0 && !optional && !allowZero) return { value: 0, error: `Enter ${what} above zero.` };
	if (value > MAX_AMOUNT) return { value: 0, error: "That amount is too large for this calculator." };
	return { value, error: null };
}

interface NumberOptions {
	min: number;
	max: number;
	whole?: boolean;
	optional?: boolean;
	unit?: string;
}

/** Reads a plain number inside a range. A blank optional field counts as zero. */
export function readNumber(text: string, { min, max, whole = false, optional = false, unit = "" }: NumberOptions): Reading {
	if (text.trim() === "" && optional) return { value: 0, error: null };
	const value = parsePlainNumber(text);
	const suffix = unit ? ` ${unit}` : "";
	if (Number.isNaN(value) || value < min || value > max || (whole && !Number.isInteger(value))) {
		return { value: 0, error: `Enter a ${whole ? "whole " : ""}number from ${min} to ${max}${suffix}.` };
	}
	return { value, error: null };
}

const exactFormatters = new Map<CurrencyCode, Intl.NumberFormat>();

/** Two decimals, grouped the way the currency is written: $1,516.96 or ₹12,34,567.00. */
export function formatExact(value: number, currency: CurrencyCode): string {
	let formatter = exactFormatters.get(currency);
	if (!formatter) {
		formatter = new Intl.NumberFormat(CURRENCIES[currency].locale, {
			style: "currency",
			currency,
			minimumFractionDigits: 2,
			maximumFractionDigits: 2,
		});
		exactFormatters.set(currency, formatter);
	}
	// Tiny negatives would otherwise print as -$0.00.
	return formatter.format(Math.abs(value) < 0.005 ? 0 : value);
}

/** "8.64%", without trailing zeros past the decimals asked for. */
export function formatPercent(value: number, digits = 2): string {
	return `${Number((Math.abs(value) < 10 ** -digits / 2 ? 0 : value).toFixed(digits))}%`;
}

/** 27 months becomes "2 years 3 months". */
export function monthsInWords(months: number): string {
	const years = Math.floor(months / 12);
	const rest = Math.round(months - years * 12);
	const parts: string[] = [];
	if (years > 0) parts.push(`${years} year${years === 1 ? "" : "s"}`);
	if (rest > 0 || years === 0) parts.push(`${rest} month${rest === 1 ? "" : "s"}`);
	return parts.join(" ");
}

/** Rounds to cents or paise. The nudge keeps 1.005 from falling to 1.00. */
export function roundToCents(value: number): number {
	return Math.round(value * 100 + Math.sign(value) * 1e-7) / 100;
}
