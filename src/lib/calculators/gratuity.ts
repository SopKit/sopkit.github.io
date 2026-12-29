// Gratuity in India.
//
// Covered employees: Code on Social Security, 2020, section 53, in force since
// 21 November 2025. Fifteen days' wages for each completed year, where a part of
// a year longer than six months counts as a year. Fifteen days' wages of a
// monthly-paid employee is the monthly wage ÷ 26 × 15 (Explanation 3).
// Fixed-term contracts and death in service are paid pro rata.
//
// Employers outside the law: no statutory amount. The income-tax exemption uses
// half a month's average salary for each completed year, part years ignored.

export type GratuityCase = "regular" | "fixed-term" | "disablement" | "death" | "not-covered";

export const GRATUITY_CEILING = 2_000_000;

export interface GratuityInput {
	situation: GratuityCase;
	/** Last drawn monthly basic pay plus DA (10-month average when not covered). */
	basicPay: number;
	/** Whole monthly pay including allowances, or 0 when unknown. */
	totalPay: number;
	years: number;
	/** 0 to 11 */
	months: number;
}

export interface GratuityResult {
	eligible: boolean;
	/** Months of service still missing when not eligible. */
	monthsShort: number;
	wageUsed: number;
	raisedToHalf: boolean;
	yearsCounted: number;
	beforeCeiling: number;
	amount: number;
	capped: boolean;
}

const MINIMUM_MONTHS: Record<GratuityCase, number> = {
	regular: 60,
	"fixed-term": 12,
	disablement: 0,
	death: 0,
	"not-covered": 12,
};

/** Service that counts, in years. */
export function yearsCounted(situation: GratuityCase, years: number, months: number): number {
	if (situation === "fixed-term" || situation === "death") return years + months / 12;
	if (situation === "not-covered") return years;
	return years + (months > 6 ? 1 : 0);
}

export function calculateGratuity(input: GratuityInput): GratuityResult {
	const { situation, basicPay, totalPay, years, months } = input;
	const covered = situation !== "not-covered";
	// Allowances above half of total pay are added back to wages (section 2(88)).
	const wageUsed = covered ? Math.max(basicPay, totalPay / 2) : basicPay;
	const monthsShort = Math.max(0, MINIMUM_MONTHS[situation] - (years * 12 + months));
	const eligible = monthsShort === 0;
	const counted = yearsCounted(situation, years, months);
	const beforeCeiling = eligible ? wageUsed * (covered ? 15 / 26 : 15 / 30) * counted : 0;
	const capped = covered && beforeCeiling > GRATUITY_CEILING;
	return {
		eligible,
		monthsShort,
		wageUsed,
		raisedToHalf: wageUsed > basicPay,
		yearsCounted: counted,
		beforeCeiling,
		amount: capped ? GRATUITY_CEILING : beforeCeiling,
		capped,
	};
}
