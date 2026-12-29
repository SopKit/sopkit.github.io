// Return on investment: what came back, less what went in, over what went in.

export interface RoiResult {
	gain: number;
	/** Percent of the amount invested. */
	roi: number;
	/** Yearly rate that gives the same result when compounded; null for a period of zero. */
	annualized: number | null;
	multiple: number;
}

export function returnOnInvestment(invested: number, finalValue: number, income: number, years: number): RoiResult {
	const back = finalValue + income;
	const gain = back - invested;
	return {
		gain,
		roi: (gain / invested) * 100,
		annualized: years > 0 ? ((back / invested) ** (1 / years) - 1) * 100 : null,
		multiple: back / invested,
	};
}
