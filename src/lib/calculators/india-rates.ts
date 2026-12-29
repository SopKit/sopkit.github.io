// Government-set rates shown by the PPF, Sukanya Samriddhi, GST, NPS and income
// tax calculators, with the day they were last compared with the source.
//
// Update RATES_CHECKED_ON only after opening the sources again:
// - Small savings: Department of Economic Affairs memorandum F.No.1/4/2019-NS of
//   30 September 2026 (rates for October to December 2026, unchanged). The next
//   one is due around 31 December for January to March 2027.
// - GST: 56th GST Council (5%, 18% and 40% from 22 September 2025) and 57th GST
//   Council of 8 October 2026 (no rate changes).

export const RATES_CHECKED_ON = "30 December 2026";

/** The quarter the two small savings rates below were notified for. */
export const SMALL_SAVINGS_QUARTER = "October to December 2026";
export const PPF_RATE = 7.1;
export const SSY_RATE = 8.2;

export const DEPOSIT_TIMINGS = ["april", "monthly", "march"] as const;
export type DepositTiming = (typeof DEPOSIT_TIMINGS)[number];

/**
 * PPF and Sukanya Samriddhi pay interest for a calendar month on the lowest
 * balance between the close of the 5th and the end of the month, and add it to
 * the account once a year. This is the average number of months a year's deposit
 * earns in its first year: 12 when paid by 5 April, (12 + 11 + ... + 1) / 12 when
 * spread over twelve months, none when paid after 5 March.
 */
export const FIRST_YEAR_MONTHS: Record<DepositTiming, number> = { april: 12, monthly: 6.5, march: 0 };

/** Interest credited at the end of a year on the opening balance and that year's deposits. */
export function smallSavingsInterest(openingBalance: number, yearlyDeposit: number, annualPercent: number, timing: DepositTiming): number {
	return ((openingBalance + (yearlyDeposit * FIRST_YEAR_MONTHS[timing]) / 12) * annualPercent) / 100;
}
