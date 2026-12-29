// SIP projection. A typed yearly return is turned into a monthly rate by dividing
// by 12, the convention of most Indian SIP calculators; 12% a year then compounds
// to 12.68%. `cagrValue` shows the same SIP with the return read as yearly growth.

import { effectiveMonthlyRate } from "./lumpsum";

export type SipTiming = "start" | "end";

/** Value of 1 a month after `months` at monthly rate `i`. */
export function sipGrowthFactor(i: number, months: number, timing: SipTiming): number {
	if (Math.abs(i) < 1e-12) return months;
	const end = ((1 + i) ** months - 1) / i;
	return timing === "start" ? end * (1 + i) : end;
}

export interface SipYear {
	/** Months invested so far. The last row can fall inside a year. */
	months: number;
	invested: number;
	value: number;
}

export interface SipResult {
	invested: number;
	value: number;
	gain: number;
	/** The same SIP when the return is the fund's yearly growth (CAGR). */
	cagrValue: number;
	rows: SipYear[];
}

export function projectSip(monthly: number, annualPercent: number, months: number, timing: SipTiming): SipResult {
	const i = annualPercent / 1200;
	const at = (m: number, rate = i) => monthly * sipGrowthFactor(rate, m, timing);
	const rows: SipYear[] = [];
	for (let m = Math.min(12, months); ; m = Math.min(m + 12, months)) {
		rows.push({ months: m, invested: monthly * m, value: at(m) });
		if (m >= months) break;
	}
	const invested = monthly * months;
	const value = at(months);
	return { invested, value, gain: value - invested, cagrValue: at(months, effectiveMonthlyRate(annualPercent)), rows };
}
