// Employees' Provident Fund projection.
//
// Contribution split: 12% from the employee and 12% from the employer. For a
// member of the pension scheme (EPS), 8.33% of wages up to the wage ceiling is
// taken out of the employer's share and only the rest reaches the EPF account.
// The ceiling is ₹25,000 a month from 17 September 2026 (S.O. 5109(E)).
//
// Interest: worked out on monthly balances and added once a year. A sum credited
// during the year earns interest from the first day of the next month
// (EPF Scheme 2026, para 42), so twelve equal credits earn 11 + 10 + ... + 0 = 66
// months of interest between them in the year they are paid.

export const EPF_RATE_PERCENT = 8.25; // declared for 2025-26
export const EPF_WAGE_CEILING = 25_000;
export const EPS_LAST_AGE = 58;

export interface EpfWageInput {
	/** Monthly basic pay plus dearness allowance. */
	wage: number;
	/** The employee's own rate. 12 is the statutory rate, more is voluntary (VPF). */
	employeePercent: number;
	/** true: PF is paid on the full wage. false: it stops at the ceiling. */
	onFullWage: boolean;
	inPensionScheme: boolean;
	wageCeiling: number;
}

export interface EpfSplit {
	employee: number;
	employerEpf: number;
	employerEps: number;
}

/** One month's contributions, each rounded to the rupee as in the EPFO return. */
export function epfSplit(input: EpfWageInput): EpfSplit {
	const ceilingWage = Math.min(input.wage, input.wageCeiling);
	const pfWage = input.onFullWage ? input.wage : ceilingWage;
	const employerTotal = Math.round((pfWage * 12) / 100);
	const employerEps = input.inPensionScheme ? Math.min(employerTotal, Math.round((ceilingWage * 833) / 10_000)) : 0;
	return {
		employee: Math.round((pfWage * input.employeePercent) / 100),
		employerEpf: employerTotal - employerEps,
		employerEps,
	};
}

/** Interest for a year in which `monthlyCredit` is added in each of twelve months. */
export function epfYearInterest(openingBalance: number, monthlyCredit: number, annualPercent: number): number {
	const monthly = annualPercent / 1200;
	return Math.round((openingBalance * 12 + monthlyCredit * 66) * monthly);
}

export interface EpfInput extends EpfWageInput {
	openingBalance: number;
	age: number;
	retirementAge: number;
	yearlyRaisePercent: number;
	annualPercent: number;
}

export interface EpfYear {
	age: number;
	wage: number;
	employee: number;
	employer: number;
	interest: number;
	balance: number;
}

export interface EpfProjection {
	firstMonth: EpfSplit;
	balance: number;
	employeeTotal: number;
	employerTotal: number;
	pensionTotal: number;
	interestTotal: number;
	years: EpfYear[];
}

export function projectEpf(input: EpfInput): EpfProjection {
	const years: EpfYear[] = [];
	let balance = input.openingBalance;
	let wage = input.wage;
	let employeeTotal = 0;
	let employerTotal = 0;
	let pensionTotal = 0;
	let interestTotal = 0;
	for (let age = input.age; age < input.retirementAge; age++) {
		const split = epfSplit({ ...input, wage, inPensionScheme: input.inPensionScheme && age < EPS_LAST_AGE });
		const interest = epfYearInterest(balance, split.employee + split.employerEpf, input.annualPercent);
		const employee = split.employee * 12;
		const employer = split.employerEpf * 12;
		balance += employee + employer + interest;
		employeeTotal += employee;
		employerTotal += employer;
		pensionTotal += split.employerEps * 12;
		interestTotal += interest;
		years.push({ age: age + 1, wage, employee, employer, interest, balance });
		wage *= 1 + input.yearlyRaisePercent / 100;
	}
	return { firstMonth: epfSplit(input), balance, employeeTotal, employerTotal, pensionTotal, interestTotal, years };
}
