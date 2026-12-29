// Rent budgets as a share of monthly income before tax.

export const RENT_SHARES = [25, 30, 40] as const;

export interface RentBudget {
	share: number;
	/** The rent when the share is for rent alone. */
	rentOnly: number;
	/** The rent when existing debt payments must fit in the same share. */
	afterDebts: number;
}

export function rentBudgets(monthlyIncome: number, monthlyDebts: number): RentBudget[] {
	return RENT_SHARES.map((share) => {
		const rentOnly = (monthlyIncome * share) / 100;
		return { share, rentOnly, afterDebts: Math.max(0, rentOnly - monthlyDebts) };
	});
}

export interface RentCheck {
	rentShare: number;
	rentAndDebtShare: number;
	leftOver: number;
	/** Yearly income at which this rent is exactly 30%. */
	incomeFor30: number;
}

export function checkRent(rent: number, monthlyIncome: number, monthlyDebts: number): RentCheck {
	return {
		rentShare: (rent / monthlyIncome) * 100,
		rentAndDebtShare: ((rent + monthlyDebts) / monthlyIncome) * 100,
		leftOver: monthlyIncome - rent - monthlyDebts,
		// 12 months ÷ 30% = 40 times the monthly rent.
		incomeFor30: rent * 40,
	};
}
