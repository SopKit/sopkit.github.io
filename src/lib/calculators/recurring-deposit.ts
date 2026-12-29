// Recurring deposits as Indian banks and the post office work them out: interest
// compounds every quarter, and each instalment earns it from the month it is paid.
// An instalment held for m months grows by (1 + rate/4)^(m/3).

export interface RdYear {
	/** Months since the first instalment. */
	months: number;
	deposited: number;
	value: number;
}

export interface RdResult {
	deposited: number;
	interest: number;
	maturity: number;
	years: RdYear[];
}

/** Value after `months` instalments, one at the start of each month. */
export function rdValue(monthlyDeposit: number, annualPercent: number, months: number): number {
	if (annualPercent === 0) return monthlyDeposit * months;
	const quarterly = 1 + annualPercent / 400;
	return (monthlyDeposit * (quarterly ** (months / 3) - 1)) / (1 - quarterly ** (-1 / 3));
}

export function calculateRd(monthlyDeposit: number, annualPercent: number, months: number): RdResult {
	const years: RdYear[] = [];
	for (let m = 12; m < months; m += 12) {
		years.push({ months: m, deposited: monthlyDeposit * m, value: rdValue(monthlyDeposit, annualPercent, m) });
	}
	const deposited = monthlyDeposit * months;
	const maturity = rdValue(monthlyDeposit, annualPercent, months);
	years.push({ months, deposited, value: maturity });
	return { deposited, interest: maturity - deposited, maturity, years };
}

/** The monthly instalment that matures at `target`. */
export function rdDepositForTarget(target: number, annualPercent: number, months: number): number {
	return target / rdValue(1, annualPercent, months);
}
