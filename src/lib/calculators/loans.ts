// Fixed-rate loans repaid in equal monthly instalments (mortgage, car loan, EMI).
// The yearly rate is divided by 12, which is how US and Indian lenders quote it.

export function monthlyPayment(principal: number, annualPercent: number, months: number): number {
	if (months <= 0) return 0;
	const r = annualPercent / 1200;
	return r === 0 ? principal / months : (principal * r) / (1 - (1 + r) ** -months);
}

/** The largest loan that a given monthly payment clears in time. */
export function loanForPayment(payment: number, annualPercent: number, months: number): number {
	const r = annualPercent / 1200;
	return r === 0 ? payment * months : (payment * (1 - (1 + r) ** -months)) / r;
}

export interface AmortizationYear {
	year: number;
	principal: number;
	interest: number;
	balance: number;
}

export interface Amortization {
	/** The contractual payment, without any extra. */
	payment: number;
	/** Months until the balance is zero. */
	months: number;
	totalInterest: number;
	totalPaid: number;
	years: AmortizationYear[];
}

export function amortize(principal: number, annualPercent: number, months: number, extraPerMonth = 0): Amortization {
	const r = annualPercent / 1200;
	const payment = monthlyPayment(principal, annualPercent, months);
	const years: AmortizationYear[] = [];
	let balance = principal;
	let totalInterest = 0;
	let month = 0;
	let current: AmortizationYear | null = null;
	while (month < months && balance > 0.005) {
		if (month % 12 === 0) {
			current = { year: month / 12 + 1, principal: 0, interest: 0, balance };
			years.push(current);
		}
		month++;
		const interest = balance * r;
		// The last instalment clears whatever is left.
		const towardsPrincipal = month === months ? balance : Math.min(balance, payment + extraPerMonth - interest);
		balance -= towardsPrincipal;
		totalInterest += interest;
		if (current) {
			current.principal += towardsPrincipal;
			current.interest += interest;
			current.balance = Math.max(0, balance);
		}
	}
	return { payment, months: month, totalInterest, totalPaid: principal + totalInterest, years };
}

/* ------------------------------------------------------------------ */
/* Home loan eligibility (India)                                       */
/* ------------------------------------------------------------------ */

const LAKH = 100_000;

/**
 * The most a bank may lend against a home under the RBI loan-to-value limits:
 * 90% for loans up to ₹30 lakh, 80% up to ₹75 lakh and 75% above that.
 * Source: RBI (Commercial Banks - Credit Facilities) Directions, 2025, para 111.
 */
export function ltvLimit(propertyPrice: number): number {
	const small = Math.min(propertyPrice * 0.9, 30 * LAKH);
	const middle = Math.min(propertyPrice * 0.8, 75 * LAKH);
	const large = propertyPrice * 0.75;
	if (large > 75 * LAKH) return large;
	return middle > 30 * LAKH ? middle : small;
}

export interface EligibilityInput {
	monthlyIncome: number;
	existingEmis: number;
	/** Share of income the lender allows for all EMIs together, in percent. */
	emiSharePercent: number;
	annualPercent: number;
	years: number;
	/** Zero means the property is not chosen yet. */
	propertyPrice: number;
}

export interface Eligibility {
	/** What is left for the new EMI after existing ones. Zero when nothing is. */
	emiRoom: number;
	loanFromIncome: number;
	loanFromProperty: number | null;
	loan: number;
	limitedBy: "income" | "property";
	emi: number;
	totalInterest: number;
}

export function homeLoanEligibility(input: EligibilityInput): Eligibility {
	const months = input.years * 12;
	const emiRoom = Math.max(0, (input.monthlyIncome * input.emiSharePercent) / 100 - input.existingEmis);
	const loanFromIncome = loanForPayment(emiRoom, input.annualPercent, months);
	const loanFromProperty = input.propertyPrice > 0 ? ltvLimit(input.propertyPrice) : null;
	const limitedBy = loanFromProperty !== null && loanFromProperty < loanFromIncome ? "property" : "income";
	const loan = limitedBy === "property" ? (loanFromProperty as number) : loanFromIncome;
	const emi = monthlyPayment(loan, input.annualPercent, months);
	return { emiRoom, loanFromIncome, loanFromProperty, loan, limitedBy, emi, totalInterest: emi * months - loan };
}
