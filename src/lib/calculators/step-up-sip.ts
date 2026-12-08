// Step-up SIP projection. Uses the same convention as SopKit's SIP calculator:
// contributions are made at the start of each month and compound at a monthly
// rate i = annual% / 1200. The monthly amount rises by the step-up percentage
// after every 12 instalments.

export interface StepUpYearRow {
	year: number;
	monthlyAmount: number;
	investedThisYear: number;
	totalInvested: number;
	valueAtYearEnd: number;
}

export interface StepUpSipResult {
	totalInvested: number;
	finalValue: number;
	gains: number;
	flatInvested: number;
	flatFinalValue: number;
	rows: StepUpYearRow[];
}

export function calculateStepUpSip(
	startMonthly: number,
	stepUpPercent: number,
	annualReturnPercent: number,
	years: number,
): StepUpSipResult {
	const i = Math.max(0, annualReturnPercent) / 1200;
	const totalYears = Math.max(0, Math.floor(years));
	const step = Math.max(0, stepUpPercent) / 100;
	const rows: StepUpYearRow[] = [];
	let value = 0;
	let invested = 0;
	let flatValue = 0;
	let flatInvested = 0;
	let monthly = Math.max(0, startMonthly);

	for (let year = 1; year <= totalYears; year++) {
		let investedThisYear = 0;
		for (let m = 0; m < 12; m++) {
			value = (value + monthly) * (1 + i);
			flatValue = (flatValue + startMonthly) * (1 + i);
			investedThisYear += monthly;
			flatInvested += startMonthly;
		}
		invested += investedThisYear;
		rows.push({ year, monthlyAmount: monthly, investedThisYear, totalInvested: invested, valueAtYearEnd: value });
		monthly = monthly * (1 + step);
	}

	return {
		totalInvested: invested,
		finalValue: value,
		gains: value - invested,
		flatInvested,
		flatFinalValue: flatValue,
		rows,
	};
}
