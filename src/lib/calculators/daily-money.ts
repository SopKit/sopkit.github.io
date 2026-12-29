// Shared number handling for the shopping, tipping and fee calculators.

/**
 * Reads what people type in a price box: "1,299.50", "$45", "1,25,000", "12,50".
 * Empty text is NaN so callers can tell "nothing yet" from zero; unreadable text is null.
 */
export function parseNumber(text: string): number | null {
	let raw = text.trim().replace(/[\s$£€₹¥%]/g, "");
	if (raw === "") return Number.NaN;
	if (raw.includes(".")) raw = raw.replace(/,/g, "");
	else if (/^-?\d+,(\d{1,2}|\d{4,})$/.test(raw)) raw = raw.replace(",", ".");
	else raw = raw.replace(/,/g, "");
	return /^-?(\d+(\.\d*)?|\.\d+)$/.test(raw) ? Number(raw) : null;
}

/** Usable number, or the fallback for an empty box; null when the text cannot be read. */
export function readOr(text: string, fallback: number): number | null {
	const n = parseNumber(text);
	return n === null ? null : Number.isNaN(n) ? fallback : n;
}

/** Round half up to a number of decimals without 1.005-style binary surprises. */
export function roundTo(value: number, decimals = 2): number {
	if (!Number.isFinite(value)) return value;
	const factor = 10 ** decimals;
	const scaled = Number((Math.abs(value) * factor).toPrecision(14));
	return (Math.sign(value) * Math.round(scaled)) / factor || 0;
}

export function money(value: number): string {
	return new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(roundTo(value));
}

export function plain(value: number, decimals = 2): string {
	return new Intl.NumberFormat("en-US", { maximumFractionDigits: decimals }).format(roundTo(value, decimals));
}

/** Largest amount the pages accept; above this cents stop being exact. */
export const MAX_AMOUNT = 1_000_000_000_000;
