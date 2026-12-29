// Compound annual growth rate: CAGR = (end / start)^(1 / years) - 1.

const MS_PER_YEAR = 365.25 * 24 * 60 * 60 * 1000;

export type CagrOutcome = { ok: true; value: number } | { ok: false; error: string };

/** Years between two ISO dates (YYYY-MM-DD), using 365.25-day years. */
export function yearsBetween(startIso: string, endIso: string): number {
	const start = Date.parse(`${startIso}T00:00:00Z`);
	const end = Date.parse(`${endIso}T00:00:00Z`);
	if (!Number.isFinite(start) || !Number.isFinite(end)) return Number.NaN;
	return (end - start) / MS_PER_YEAR;
}

export function calculateCagr(start: number, end: number, years: number): CagrOutcome {
	if (!Number.isFinite(start) || start <= 0) {
		return { ok: false, error: "The starting value must be greater than zero; growth from zero or a negative base has no CAGR." };
	}
	if (!Number.isFinite(end) || end < 0) {
		return { ok: false, error: "The ending value cannot be negative. CAGR is undefined when an investment ends below zero." };
	}
	if (!Number.isFinite(years) || years <= 0) {
		return { ok: false, error: "The period must be longer than zero years. Check that the end date is after the start date." };
	}
	const value = Math.pow(end / start, 1 / years) - 1;
	return Number.isFinite(value) ? { ok: true, value } : { ok: false, error: "The growth is too fast to show as a yearly rate. Check the period." };
}

/** Value after `years` of growth at `cagrPercent` per year. */
export function futureValueAtCagr(start: number, cagrPercent: number, years: number): CagrOutcome {
	if (!Number.isFinite(start) || start < 0) {
		return { ok: false, error: "The starting value cannot be negative." };
	}
	if (!Number.isFinite(cagrPercent) || cagrPercent <= -100) {
		return { ok: false, error: "The growth rate must be above -100% a year." };
	}
	if (!Number.isFinite(years) || years < 0) {
		return { ok: false, error: "The period cannot be negative." };
	}
	const value = start * Math.pow(1 + cagrPercent / 100, years);
	return Number.isFinite(value) ? { ok: true, value } : { ok: false, error: "The result is too large to show. Lower the rate or the period." };
}
