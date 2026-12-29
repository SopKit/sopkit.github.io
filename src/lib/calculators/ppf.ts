// Public Provident Fund projection. By default the yearly deposit is made on or
// before 5 April, so it counts toward the lowest monthly balance for all twelve
// months and earns the full year's interest, credited once at year end:
//   B_y = (B_{y-1} + D) * (1 + r)
// Other deposit timings earn interest for fewer months of their first year.

import { smallSavingsInterest, type DepositTiming } from "./india-rates";

export const PPF_MIN_DEPOSIT = 500;
export const PPF_MAX_DEPOSIT = 150000;
export const PPF_BASE_TENURE = 15;
export const PPF_MAX_EXTENSIONS = 3; // 15 + 3 x 5 = 30 years in this calculator

export interface PpfYearRow {
	year: number;
	deposit: number;
	interest: number;
	closingBalance: number;
}

export interface PpfResult {
	years: number;
	totalInvested: number;
	totalInterest: number;
	maturity: number;
	rows: PpfYearRow[];
}

export function validatePpfDeposit(deposit: number): string | null {
	if (!Number.isFinite(deposit) || deposit < PPF_MIN_DEPOSIT) {
		return `The minimum PPF deposit is ₹${PPF_MIN_DEPOSIT} per financial year.`;
	}
	if (deposit > PPF_MAX_DEPOSIT) {
		return "PPF accepts at most ₹1,50,000 per financial year; deposits above that earn no interest.";
	}
	return null;
}

export function calculatePpf(
	yearlyDeposit: number,
	annualRatePercent: number,
	extensions = 0,
	depositDuringExtension = true,
	timing: DepositTiming = "april",
): PpfResult {
	const rate = Math.max(0, annualRatePercent);
	const ext = Math.min(PPF_MAX_EXTENSIONS, Math.max(0, Math.floor(extensions)));
	const years = PPF_BASE_TENURE + ext * 5;
	const rows: PpfYearRow[] = [];
	let balance = 0;
	let invested = 0;
	for (let year = 1; year <= years; year++) {
		const deposit = year <= PPF_BASE_TENURE || depositDuringExtension ? yearlyDeposit : 0;
		const interest = smallSavingsInterest(balance, deposit, rate, timing);
		balance = balance + deposit + interest;
		invested += deposit;
		rows.push({ year, deposit, interest, closingBalance: balance });
	}
	return { years, totalInvested: invested, totalInterest: balance - invested, maturity: balance, rows };
}
