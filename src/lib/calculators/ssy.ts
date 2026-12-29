// Sukanya Samriddhi account: deposits for 15 years, maturity 21 years after opening.
// Rules: Sukanya Samriddhi Account Scheme, 2019 (G.S.R. 914(E)), paragraphs 3 to 9.

import { smallSavingsInterest, type DepositTiming } from "./india-rates";

export const SSY_MIN_DEPOSIT = 250;
export const SSY_MAX_DEPOSIT = 150000;
export const SSY_DEPOSIT_YEARS = 15;
export const SSY_YEARS = 21;

export interface SsyYear {
	year: number;
	deposit: number;
	interest: number;
	balance: number;
}

export interface SsyResult {
	deposits: number;
	interest: number;
	maturity: number;
	rows: SsyYear[];
}

export function projectSsy(yearlyDeposit: number, annualPercent: number, timing: DepositTiming = "april"): SsyResult {
	const rows: SsyYear[] = [];
	let balance = 0;
	let deposits = 0;
	for (let year = 1; year <= SSY_YEARS; year++) {
		const deposit = year <= SSY_DEPOSIT_YEARS ? yearlyDeposit : 0;
		// The scheme rounds the yearly interest to the nearest rupee, 50 paise and above up.
		const interest = Math.round(smallSavingsInterest(balance, deposit, annualPercent, timing));
		balance += deposit + interest;
		deposits += deposit;
		rows.push({ year, deposit, interest, balance });
	}
	return { deposits, interest: balance - deposits, maturity: balance, rows };
}
