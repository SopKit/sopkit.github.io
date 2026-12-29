// How long money takes to double at a steady yearly rate, by the rule of 72 and exactly.

export function ruleYears(ratePercent: number): number {
	return 72 / ratePercent;
}

export function exactYears(ratePercent: number): number {
	return Math.log(2) / Math.log1p(ratePercent / 100);
}

export function ruleRate(years: number): number {
	return 72 / years;
}

export function exactRate(years: number): number {
	return (2 ** (1 / years) - 1) * 100;
}

/** What 1 grows to after the time the rule gives. Exactly 2 would mean no error. */
export function multipleAtRule(ratePercent: number): number {
	return (1 + ratePercent / 100) ** ruleYears(ratePercent);
}
