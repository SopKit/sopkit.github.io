// Pay after a raise, the raise between two salaries, and what is left after tax.

import { incomeTax } from "./india-salary";

const STANDARD_DEDUCTION = 75000;

/** New-regime tax on a yearly salary with only the standard deduction. */
export function newRegimeTax(yearlySalary: number): number {
	return incomeTax(yearlySalary - STANDARD_DEDUCTION, "new").total;
}

export interface HikeResult {
	before: number;
	after: number;
	percent: number;
	/** Yearly raise before tax. */
	raise: number;
	/** Extra income tax the raise causes in a year. */
	extraTax: number;
	raiseAfterTax: number;
}

/** Both salaries are yearly amounts. */
export function compareSalaries(before: number, after: number): HikeResult {
	const raise = after - before;
	const extraTax = newRegimeTax(after) - newRegimeTax(before);
	return { before, after, percent: (raise / before) * 100, raise, extraTax, raiseAfterTax: raise - extraTax };
}

export function salaryAfterHike(before: number, percent: number): HikeResult {
	return compareSalaries(before, before * (1 + percent / 100));
}

/** Salary in each following year with the same raise every year. */
export function laterYears(salary: number, yearlyPercent: number, years: number): number[] {
	return Array.from({ length: years }, (_, i) => salary * (1 + yearlyPercent / 100) ** (i + 1));
}
