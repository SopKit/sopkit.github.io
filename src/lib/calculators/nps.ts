// NPS Tier I corpus and what may be taken out of it.
//
// Exit rules: PFRDA (Exits and Withdrawals under the National Pension System)
// (Amendment) Regulations, 2025, gazette of December 2025, regulations 3 and 4.
// Tax: Income-tax Act, 2025, Schedule II, entry 6 (earlier section 10(12A)): the
// payment from the NPS Trust is exempt up to 60% of the total amount payable.

export type NpsSector = "private" | "government";

/** Smallest share of the corpus that must buy an annuity on a normal exit. */
export const MIN_ANNUITY_PERCENT: Record<NpsSector, number> = { private: 20, government: 40 };
/** Up to this corpus everything may be withdrawn. */
export const FULL_WITHDRAWAL_LIMIT = 800000;
/** Up to this corpus a one-time withdrawal of 6 lakh with the rest paid over six years or more is allowed. */
export const PART_WITHDRAWAL_LIMIT = 1200000;
export const TAX_FREE_SHARE = 0.6;

export interface NpsInput {
	monthly: number;
	/** Corpus already in the account. */
	balance: number;
	months: number;
	annualPercent: number;
	annuityPercent: number;
	annuityRatePercent: number;
	sector: NpsSector;
}

export interface NpsResult {
	corpus: number;
	paidIn: number;
	gain: number;
	minAnnuityPercent: number;
	/** The share used, which is never below the minimum. */
	annuityPercent: number;
	annuity: number;
	lumpSum: number;
	taxFreeLumpSum: number;
	taxableLumpSum: number;
	monthlyPension: number;
	size: "full" | "part" | "standard";
}

export function projectNps(input: NpsInput): NpsResult {
	const i = input.annualPercent / 1200;
	const growth = (1 + i) ** input.months;
	// Contributions go in at the start of each month.
	const factor = i === 0 ? input.months : ((growth - 1) / i) * (1 + i);
	const corpus = input.balance * growth + input.monthly * factor;
	const paidIn = input.balance + input.monthly * input.months;

	const size = corpus <= FULL_WITHDRAWAL_LIMIT ? "full" : corpus <= PART_WITHDRAWAL_LIMIT ? "part" : "standard";
	const minAnnuityPercent = size === "full" ? 0 : MIN_ANNUITY_PERCENT[input.sector];
	const annuityPercent = Math.min(100, Math.max(minAnnuityPercent, input.annuityPercent));
	const annuity = (corpus * annuityPercent) / 100;
	const lumpSum = corpus - annuity;
	const taxFreeLumpSum = Math.min(lumpSum, corpus * TAX_FREE_SHARE);
	return {
		corpus,
		paidIn,
		gain: corpus - paidIn,
		minAnnuityPercent,
		annuityPercent,
		annuity,
		lumpSum,
		taxFreeLumpSum,
		// A 40% annuity leaves exactly the tax-free 60%; ignore the rounding dust.
		taxableLumpSum: lumpSum - taxFreeLumpSum < 0.005 ? 0 : lumpSum - taxFreeLumpSum,
		monthlyPension: (annuity * input.annuityRatePercent) / 1200,
		size,
	};
}
