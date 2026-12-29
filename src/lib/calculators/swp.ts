// Systematic withdrawal plan (SWP): a corpus that grows every month while a
// fixed or yearly rising amount is taken out. The balance is always moved one
// month at a time, whatever the withdrawal frequency.
import type { CurrencyCode } from "./lumpsum";

export type SwpFrequency = "monthly" | "quarterly" | "yearly";
export type SwpTiming = "start" | "end";
/**
 * How a yearly return becomes a monthly rate.
 * effective: (1 + r)^(1/12) - 1, so twelve months of growth equal exactly r.
 * nominal: r / 12, which compounds to slightly more than r over a year.
 */
export type SwpRateMethod = "effective" | "nominal";

export const MONTHS_BETWEEN: Record<SwpFrequency, number> = { monthly: 1, quarterly: 3, yearly: 12 };

export interface SwpInput {
	corpus: number;
	/** Amount taken each time during the first year. */
	withdrawal: number;
	frequency: SwpFrequency;
	annualReturn: number;
	years: number;
	/** Yearly increase of the withdrawal, in percent. */
	stepUp: number;
	timing: SwpTiming;
	rateMethod: SwpRateMethod;
	inflation: number;
	/** Optional return for each year, used for stress tests. Falls back to annualReturn. */
	yearReturns?: number[];
}

export interface SwpMonthRow {
	month: number;
	opening: number;
	growth: number;
	withdrawal: number;
	closing: number;
	/** The withdrawal in the prices of the day the plan starts. */
	realWithdrawal: number;
}

export interface SwpYearFigures {
	opening: number;
	growth: number;
	withdrawn: number;
	closing: number;
	withdrawnToDate: number;
}

export interface SwpYearRow extends SwpYearFigures {
	year: number;
	/** Planned amount of each withdrawal in this year. */
	planned: number;
	/** The first planned withdrawal of this year in today's money. */
	realPlanned: number;
	/** The same figures in today's money. */
	real: SwpYearFigures;
}

export interface SwpResult {
	totalWithdrawn: number;
	finalValue: number;
	growth: number;
	real: { totalWithdrawn: number; finalValue: number; growth: number };
	/** Month of the last payment when the plan cannot pay every withdrawal; null when it lasts. */
	depletionMonth: number | null;
	/** Amount of that last payment, which can be smaller than planned. */
	lastPayment: number;
	/** What the last payment should have been. */
	lastPlanned: number;
	withdrawalsPaid: number;
	withdrawalsPlanned: number;
	months: SwpMonthRow[];
	years: SwpYearRow[];
}

export function monthlyRate(annualPercent: number, method: SwpRateMethod): number {
	return method === "nominal" ? annualPercent / 1200 : (1 + annualPercent / 100) ** (1 / 12) - 1;
}

/** Percent a year that a monthly rate really compounds to. */
export function yearlyFromMonthly(rate: number): number {
	return ((1 + rate) ** 12 - 1) * 100;
}

function isWithdrawalMonth(month: number, frequency: SwpFrequency, timing: SwpTiming): boolean {
	const gap = MONTHS_BETWEEN[frequency];
	return timing === "start" ? (month - 1) % gap === 0 : month % gap === 0;
}

function plannedWithdrawal(input: SwpInput, month: number): number {
	return input.withdrawal * (1 + input.stepUp / 100) ** Math.floor((month - 1) / 12);
}

function rateForMonth(input: SwpInput, month: number): number {
	const annual = input.yearReturns?.[Math.floor((month - 1) / 12)] ?? input.annualReturn;
	return monthlyRate(annual, input.rateMethod);
}

export function calculateSwp(input: SwpInput): SwpResult {
	const { corpus, frequency, timing } = input;
	const monthCount = input.years * 12;
	// Leftovers below a billionth of the corpus are rounding noise, not money.
	const tolerance = corpus * 1e-9;
	const inflation = 1 + input.inflation / 100;

	const months: SwpMonthRow[] = [];
	const years: SwpYearRow[] = [];
	let balance = corpus;
	let totalWithdrawn = 0;
	let totalGrowth = 0;
	let realWithdrawn = 0;
	let withdrawalsPaid = 0;
	let withdrawalsPlanned = 0;
	let short = false;
	let lastPaidMonth = 0;
	let lastPayment = 0;
	let lastPlanned = 0;
	let yearStart = { opening: corpus, realOpening: corpus, withdrawn: 0, realWithdrawn: 0, growth: 0 };

	for (let month = 1; month <= monthCount; month++) {
		const opening = balance;
		const rate = rateForMonth(input, month);
		const planned = isWithdrawalMonth(month, frequency, timing) ? plannedWithdrawal(input, month) : 0;
		let paid = 0;
		let growth = 0;

		const pay = () => {
			if (planned <= 0) return;
			withdrawalsPlanned++;
			paid = Math.min(balance, planned);
			if (planned - paid > tolerance) short = true;
			if (paid <= tolerance) {
				paid = 0;
				return;
			}
			balance -= paid;
			if (balance <= tolerance) balance = 0;
			withdrawalsPaid++;
			lastPaidMonth = month;
			lastPayment = paid;
			lastPlanned = planned;
		};

		if (timing === "start") pay();
		growth = balance * rate;
		balance += growth;
		if (timing === "end") pay();

		const realWithdrawal = paid / inflation ** ((timing === "start" ? month - 1 : month) / 12);
		totalWithdrawn += paid;
		realWithdrawn += realWithdrawal;
		totalGrowth += growth;
		yearStart.withdrawn += paid;
		yearStart.realWithdrawn += realWithdrawal;
		yearStart.growth += growth;
		months.push({ month, opening, growth, withdrawal: paid, closing: balance, realWithdrawal });

		if (month % 12 === 0) {
			const year = month / 12;
			const realClosing = balance / inflation ** year;
			const yearAmount = plannedWithdrawal(input, month);
			const firstPayment = year - 1 + (timing === "start" ? 0 : MONTHS_BETWEEN[frequency] / 12);
			years.push({
				year,
				planned: yearAmount,
				realPlanned: yearAmount / inflation ** firstPayment,
				opening: yearStart.opening,
				growth: yearStart.growth,
				withdrawn: yearStart.withdrawn,
				closing: balance,
				withdrawnToDate: totalWithdrawn,
				real: {
					opening: yearStart.realOpening,
					// Whatever is left after the withdrawals: growth minus the loss of buying power.
					growth: realClosing - yearStart.realOpening + yearStart.realWithdrawn,
					withdrawn: yearStart.realWithdrawn,
					closing: realClosing,
					withdrawnToDate: realWithdrawn,
				},
			});
			yearStart = { opening: balance, realOpening: realClosing, withdrawn: 0, realWithdrawn: 0, growth: 0 };
		}
	}

	const realFinal = balance / inflation ** input.years;
	return {
		totalWithdrawn,
		finalValue: balance,
		growth: totalGrowth,
		real: { totalWithdrawn: realWithdrawn, finalValue: realFinal, growth: realFinal + realWithdrawn - corpus },
		depletionMonth: short ? lastPaidMonth : null,
		lastPayment,
		lastPlanned,
		withdrawalsPaid,
		withdrawalsPlanned,
		months,
		years,
	};
}

/**
 * Largest first-year withdrawal that is paid in full for the whole period and
 * still leaves `endValue`. Each withdrawal is discounted to the first day, so
 * corpus = amount × (sum of discounted steps) + discounted endValue.
 * Returns 0 when growth alone cannot reach `endValue`.
 */
export function largestWithdrawal(input: Omit<SwpInput, "withdrawal">, endValue = 0): number {
	let growth = 1;
	let discountedSteps = 0;
	const unit: SwpInput = { ...input, withdrawal: 1 };
	for (let month = 1; month <= input.years * 12; month++) {
		const before = growth;
		growth *= 1 + rateForMonth(unit, month);
		if (isWithdrawalMonth(month, input.frequency, input.timing)) {
			discountedSteps += plannedWithdrawal(unit, month) / (input.timing === "start" ? before : growth);
		}
	}
	return Math.max(0, (input.corpus - endValue / growth) / discountedSteps);
}

/** "month 142 (year 12, month 10 of the plan)" parts for display. */
export function splitMonth(month: number): { year: number; monthOfYear: number } {
	return { year: Math.floor((month - 1) / 12) + 1, monthOfYear: ((month - 1) % 12) + 1 };
}

/* ------------------------------------------------------------------ */
/* Chart scale                                                         */
/* ------------------------------------------------------------------ */

/** Round axis ticks from 0 that cover `max`, about `count` of them. */
export function niceTicks(max: number, count = 4): number[] {
	if (!(max > 0)) return [0, 1];
	const rough = max / count;
	const power = 10 ** Math.floor(Math.log10(rough));
	const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= rough * 0.999) ?? 10 * power;
	const ticks: number[] = [];
	for (let n = 0; ; n++) {
		ticks.push(n * step);
		if (n * step >= max * 0.999) break;
	}
	return ticks;
}

/* ------------------------------------------------------------------ */
/* CSV                                                                 */
/* ------------------------------------------------------------------ */

const csv = (lines: string[][]) => `${lines.map((line) => line.join(",")).join("\r\n")}\r\n`;

export function swpYearlyCsv(result: SwpResult, currency: CurrencyCode): string {
	const c = `(${currency})`;
	return csv([
		[
			"Year",
			`Opening balance ${c}`,
			`Planned withdrawal each time ${c}`,
			`Withdrawn in year ${c}`,
			`Growth ${c}`,
			`Closing balance ${c}`,
			`Withdrawn to date ${c}`,
			`Withdrawn in year in today's money ${c}`,
			`Closing balance in today's money ${c}`,
		],
		...result.years.map((row) => [
			String(row.year),
			...[row.opening, row.planned, row.withdrawn, row.growth, row.closing, row.withdrawnToDate, row.real.withdrawn, row.real.closing].map(
				(n) => n.toFixed(2),
			),
		]),
	]);
}

export function swpMonthlyCsv(result: SwpResult, currency: CurrencyCode): string {
	const c = `(${currency})`;
	return csv([
		["Month", `Opening balance ${c}`, `Withdrawal ${c}`, `Growth ${c}`, `Closing balance ${c}`, `Withdrawal in today's money ${c}`],
		...result.months.map((row) => [
			String(row.month),
			...[row.opening, row.withdrawal, row.growth, row.closing, row.realWithdrawal].map((n) => n.toFixed(2)),
		]),
	]);
}
