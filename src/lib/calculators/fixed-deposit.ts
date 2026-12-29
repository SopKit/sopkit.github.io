/**
 * Indian bank fixed deposits.
 *
 * Cumulative: interest is added every completed quarter, M = P(1 + R/400)^n, and
 * the days left after the last full quarter earn simple interest on a 365-day
 * year. Deposits of up to 180 days earn simple interest. Monthly payouts are
 * discounted so that three of them equal one quarterly payout. Bandhan Bank and
 * CSB Bank publish this method; banks differ in small details. Without a start
 * date a month counts as 365/12 days and a quarter as 365/4 days.
 */

export type FdPayout = "maturity" | "quarterly" | "monthly";

export interface FdInput {
	principal: number;
	/** Yearly rate in percent. */
	rate: number;
	years: number;
	months: number;
	days: number;
	payout: FdPayout;
}

export interface FdYearRow {
	year: number;
	opening: number;
	interest: number;
	closing: number;
}

export interface FdResult {
	quarters: number;
	/** Days left after the last full quarter. */
	brokenDays: number;
	simpleInterest: boolean;
	maturity: number;
	interest: number;
	/** One regular payout; 0 for cumulative deposits. */
	payoutAmount: number;
	/** Interest of one year with quarterly compounding, as a percentage of the deposit. */
	effectiveYield: number;
	rows: FdYearRow[];
}

const DAYS_PER_MONTH = 365 / 12;
const DAYS_PER_QUARTER = 365 / 4;

export function fdDays(years: number, months: number, days: number): number {
	return (years * 12 + months) * DAYS_PER_MONTH + days;
}

export function calculateFd(input: FdInput): FdResult {
	const { principal, rate } = input;
	const totalDays = fdDays(input.years, input.months, input.days);
	const quarterRate = rate / 400;
	const quarters = Math.floor(totalDays / DAYS_PER_QUARTER + 1e-9);
	const brokenDays = Math.max(0, totalDays - quarters * DAYS_PER_QUARTER);
	const simple = (amount: number, days: number) => (amount * rate * days) / 36500;
	const effectiveYield = ((1 + quarterRate) ** 4 - 1) * 100;
	const simpleInterest = totalDays <= 180;

	if (simpleInterest) {
		const interest = simple(principal, totalDays);
		return {
			quarters: 0,
			brokenDays: totalDays,
			simpleInterest,
			maturity: principal + interest,
			interest,
			payoutAmount: 0,
			effectiveYield,
			rows: [{ year: 1, opening: principal, interest, closing: principal + interest }],
		};
	}

	if (input.payout !== "maturity") {
		const quarterly = principal * quarterRate;
		const m = rate / 1200;
		const monthly = quarterly / ((1 + m) ** 2 + (1 + m) + 1);
		const regular = input.payout === "quarterly" ? quarterly : monthly;
		const wholeMonths = Math.floor(totalDays / DAYS_PER_MONTH + 1e-9);
		const periods = input.payout === "quarterly" ? quarters : wholeMonths;
		const tail = simple(principal, Math.max(0, input.payout === "quarterly" ? brokenDays : totalDays - wholeMonths * DAYS_PER_MONTH));
		const interest = regular * periods + tail;
		return { quarters, brokenDays, simpleInterest, maturity: principal, interest, payoutAmount: regular, effectiveYield, rows: [] };
	}

	const rows: FdYearRow[] = [];
	let balance = principal;
	let opening = principal;
	for (let quarter = 1; quarter <= quarters; quarter++) {
		balance *= 1 + quarterRate;
		if (quarter % 4 === 0) {
			rows.push({ year: quarter / 4, opening, interest: balance - opening, closing: balance });
			opening = balance;
		}
	}
	const maturity = balance + simple(balance, brokenDays);
	if (maturity - opening > 1e-6) rows.push({ year: rows.length + 1, opening, interest: maturity - opening, closing: maturity });
	return { quarters, brokenDays, simpleInterest, maturity, interest: maturity - principal, payoutAmount: 0, effectiveYield, rows };
}
