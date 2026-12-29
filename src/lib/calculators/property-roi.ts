// Yearly return on a rented property, before tax and before any change in its price.

import { monthlyPayment } from "./loans";

export interface PropertyInput {
	price: number;
	buyingCosts: number;
	monthlyRent: number;
	/** Weeks a year without a tenant, 0 to 52. */
	emptyWeeks: number;
	yearlyExpenses: number;
	loan: number;
	loanRatePercent: number;
	loanYears: number;
}

export interface PropertyResult {
	grossYield: number;
	/** Rent received less expenses, over price plus buying costs. */
	netYield: number;
	rentReceived: number;
	netIncome: number;
	yearlyLoanPayments: number;
	cashFlow: number;
	cashInvested: number;
	/** Cash flow over cash invested. Null when no cash went in. */
	cashOnCash: number | null;
}

export function propertyReturn(input: PropertyInput): PropertyResult {
	const fullRent = input.monthlyRent * 12;
	const rentReceived = (fullRent * (52 - input.emptyWeeks)) / 52;
	const netIncome = rentReceived - input.yearlyExpenses;
	const totalCost = input.price + input.buyingCosts;
	const yearlyLoanPayments = input.loan > 0 ? monthlyPayment(input.loan, input.loanRatePercent, input.loanYears * 12) * 12 : 0;
	const cashFlow = netIncome - yearlyLoanPayments;
	const cashInvested = totalCost - input.loan;
	return {
		grossYield: (fullRent / input.price) * 100,
		netYield: (netIncome / totalCost) * 100,
		rentReceived,
		netIncome,
		yearlyLoanPayments,
		cashFlow,
		cashInvested,
		cashOnCash: cashInvested > 0 ? (cashFlow / cashInvested) * 100 : null,
	};
}
