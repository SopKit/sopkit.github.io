// The hourly rate that covers a freelancer's take-home pay, tax and costs.
// Business costs are paid out of revenue before tax, so only the take-home part is
// grossed up: revenue = take-home / (1 - tax) + costs.

export interface FreelanceInput {
	takeHome: number;
	costs: number;
	/** Average share of profit that goes in tax, in percent. */
	taxPercent: number;
	/** Added on top for quiet months, late payers and savings, in percent. */
	bufferPercent: number;
	weeksOff: number;
	billableHoursPerWeek: number;
	billableDaysPerWeek: number;
}

export interface FreelanceResult {
	profitBeforeTax: number;
	tax: number;
	buffer: number;
	revenue: number;
	weeks: number;
	hours: number;
	hourly: number;
	daily: number;
	monthly: number;
}

export function freelanceRate(input: FreelanceInput): FreelanceResult {
	const profitBeforeTax = input.takeHome / (1 - input.taxPercent / 100);
	const needed = profitBeforeTax + input.costs;
	const buffer = (needed * input.bufferPercent) / 100;
	const revenue = needed + buffer;
	const weeks = 52 - input.weeksOff;
	const hours = weeks * input.billableHoursPerWeek;
	const hourly = revenue / hours;
	return {
		profitBeforeTax,
		tax: profitBeforeTax - input.takeHome,
		buffer,
		revenue,
		weeks,
		hours,
		hourly,
		daily: revenue / (weeks * input.billableDaysPerWeek),
		monthly: revenue / 12,
	};
}
