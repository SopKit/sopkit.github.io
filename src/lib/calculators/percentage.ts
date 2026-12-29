// The everyday percentage questions. Results are cleaned of binary dust, so 0.1%
// of 3 is 0.003 and not 0.0030000000000000005.

const clean = (value: number) => Number(value.toPrecision(13));

/** x% of y. */
export const percentOf = (percent: number, whole: number) => clean((percent * whole) / 100);

/** What percent `part` is of `whole`. The whole must not be zero. */
export const shareOf = (part: number, whole: number) => clean((part / whole) * 100);

/** Percent change from `from` to `to`, measured against the size of `from`. */
export const changeBetween = (from: number, to: number) => clean(((to - from) / Math.abs(from)) * 100);

export interface AdjustedAmounts {
	increased: number;
	decreased: number;
	/** The amount that became `value` after a rise of this percentage. */
	beforeIncrease: number;
	/** The amount that became `value` after a cut; null at 100% or more, where nothing would be left. */
	beforeDecrease: number | null;
}

export function adjustBy(value: number, percent: number): AdjustedAmounts {
	const p = percent / 100;
	return {
		increased: clean(value * (1 + p)),
		decreased: clean(value * (1 - p)),
		beforeIncrease: clean(value / (1 + p)),
		beforeDecrease: p < 1 ? clean(value / (1 - p)) : null,
	};
}

/** Four decimals at most, or more for values too small to show that way. */
export function formatNumber(value: number): string {
	const small = value !== 0 && Math.abs(value) < 0.01;
	return new Intl.NumberFormat("en-US", small ? { maximumSignificantDigits: 4 } : { maximumFractionDigits: 4 }).format(value || 0);
}
