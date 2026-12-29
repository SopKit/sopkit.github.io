// Reaching a savings goal with equal deposits at the end of each month.
// Interest is added monthly at annual rate ÷ 12.

export const MAX_GOAL_MONTHS = 1200;

/** What the savings already held grow to. */
export function grownSavings(current: number, annualPercent: number, months: number): number {
	return current * (1 + annualPercent / 1200) ** months;
}

/** Deposit needed each month. Zero when the savings get there alone. */
export function depositForGoal(goal: number, current: number, annualPercent: number, months: number): number {
	const r = annualPercent / 1200;
	const missing = goal - grownSavings(current, annualPercent, months);
	if (missing <= 0) return 0;
	return r === 0 ? missing / months : (missing * r) / ((1 + r) ** months - 1);
}

export interface GoalYear {
	months: number;
	deposited: number;
	interest: number;
	balance: number;
}

/** Balance year by year, ending with the last month. */
export function goalSchedule(current: number, monthly: number, annualPercent: number, months: number): GoalYear[] {
	const r = annualPercent / 1200;
	const rows: GoalYear[] = [];
	let balance = current;
	for (let m = 1; m <= months; m++) {
		balance = balance * (1 + r) + monthly;
		if (m % 12 === 0 || m === months) {
			rows.push({ months: m, deposited: monthly * m, interest: balance - current - monthly * m, balance });
		}
	}
	return rows;
}

/** Months until the goal, or null when it takes longer than a century. */
export function monthsToGoal(goal: number, current: number, annualPercent: number, monthly: number): number | null {
	const r = annualPercent / 1200;
	let balance = current;
	for (let m = 0; m <= MAX_GOAL_MONTHS; m++) {
		if (balance >= goal - 0.005) return m;
		balance = balance * (1 + r) + monthly;
	}
	return null;
}
