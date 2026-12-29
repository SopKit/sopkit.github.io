// Old and new regime side by side for one person's yearly income, tax year 2026-27.
// The slabs, rebate, surcharge and cess come from india-salary.ts, which the salary
// calculator uses too. This file adds the deductions and the rounding.
//
// Income-tax Act, 2025: standard deduction and professional tax - section 19;
// home-loan interest - section 22; 1,50,000 limit - section 123 (earlier 80C);
// own NPS up to 50,000 - section 124 (80CCD(1B)); health insurance - section 126
// (80D); rounding to 10 rupees - section 516 (288A and 288B).

import { incomeTax, MAX_PROFESSIONAL_TAX, SECTION_123_LIMIT, type AgeBand, type TaxBreakdown, type TaxRegime } from "./india-salary";

export const NPS_LIMIT = 50000;
export const HEALTH_INSURANCE_LIMIT = 100000;
export const HOME_LOAN_INTEREST_LIMIT = 200000;
export const STANDARD_DEDUCTION: Record<TaxRegime, number> = { new: 75000, old: 50000 };

export interface TaxInput {
	/** Salary or pension before any deduction. */
	salary: number;
	/** Interest, rent and other income taxed at slab rates. No standard deduction. */
	otherIncome: number;
	age: AgeBand;
	investments: number;
	nps: number;
	healthInsurance: number;
	hraExemption: number;
	homeLoanInterest: number;
	professionalTax: number;
	otherDeductions: number;
}

export interface RegimeTax {
	standardDeduction: number;
	deductions: number;
	tax: TaxBreakdown;
	/** Tax with cess, rounded to the nearest 10 rupees. */
	payable: number;
}

export interface TaxComparison {
	gross: number;
	new: RegimeTax;
	old: RegimeTax;
	better: TaxRegime | "same";
	difference: number;
	/** Old-regime deductions, besides the standard one, at which both regimes cost the same. */
	breakEvenDeductions: number;
}

/** Drops the paise, then rounds to the nearest 10 rupees with 5 going up. */
export function roundToTen(amount: number): number {
	return Math.round(Math.floor(amount + 1e-6) / 10) * 10;
}

function regimeTax(gross: number, standardDeduction: number, deductions: number, regime: TaxRegime, age: AgeBand): RegimeTax {
	const taxable = roundToTen(Math.max(0, gross - standardDeduction - deductions));
	const tax = incomeTax(taxable, regime, age);
	return { standardDeduction, deductions, tax, payable: roundToTen(tax.total) };
}

/** Old-regime deductions with each limit applied. */
export function cappedDeductions(input: TaxInput): number {
	return (
		Math.min(input.investments, SECTION_123_LIMIT) +
		Math.min(input.nps, NPS_LIMIT) +
		Math.min(input.healthInsurance, HEALTH_INSURANCE_LIMIT) +
		input.hraExemption +
		Math.min(input.homeLoanInterest, HOME_LOAN_INTEREST_LIMIT) +
		Math.min(input.professionalTax, MAX_PROFESSIONAL_TAX) +
		input.otherDeductions
	);
}

export function compareRegimes(input: TaxInput): TaxComparison {
	const gross = input.salary + input.otherIncome;
	const standard = (regime: TaxRegime) => Math.min(input.salary, STANDARD_DEDUCTION[regime]);
	const newRegime = regimeTax(gross, standard("new"), 0, "new", input.age);
	const old = (deductions: number) => regimeTax(gross, standard("old"), deductions, "old", input.age);
	const oldRegime = old(cappedDeductions(input));

	// More deductions never raise the tax, so the crossing point can be found by halving.
	let low = 0;
	let high = Math.ceil(gross);
	while (low < high) {
		const middle = Math.floor((low + high) / 2);
		if (old(middle).payable <= newRegime.payable) high = middle;
		else low = middle + 1;
	}

	const difference = oldRegime.payable - newRegime.payable;
	return {
		gross,
		new: newRegime,
		old: oldRegime,
		better: difference === 0 ? "same" : difference > 0 ? "new" : "old",
		difference: Math.abs(difference),
		breakEvenDeductions: low,
	};
}
