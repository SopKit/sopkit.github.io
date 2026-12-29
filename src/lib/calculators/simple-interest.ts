// Simple interest: I = P × R × T ÷ 100, with T in years. The same relation is
// turned round to find the principal, the rate or the time.

export type TimeUnit = "years" | "months" | "days";

const PER_YEAR: Record<TimeUnit, number> = { years: 1, months: 12, days: 365 };

export function toYears(time: number, unit: TimeUnit): number {
	return time / PER_YEAR[unit];
}

export function fromYears(years: number, unit: TimeUnit): number {
	return years * PER_YEAR[unit];
}

export function simpleInterest(principal: number, ratePercent: number, years: number): number {
	return (principal * ratePercent * years) / 100;
}

export function principalFor(interest: number, ratePercent: number, years: number): number {
	return (interest * 100) / (ratePercent * years);
}

export function rateFor(interest: number, principal: number, years: number): number {
	return (interest * 100) / (principal * years);
}

export function yearsFor(interest: number, principal: number, ratePercent: number): number {
	return (interest * 100) / (principal * ratePercent);
}

/** Interest on the same terms if it were added to the balance once a year. */
export function compoundInterest(principal: number, ratePercent: number, years: number): number {
	return principal * ((1 + ratePercent / 100) ** years - 1);
}
