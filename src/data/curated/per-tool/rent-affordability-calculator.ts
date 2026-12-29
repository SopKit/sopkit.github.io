import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `On $5,000 a month before tax, the 30% rule puts your rent at $1,500. If you also pay $500 a month towards loans and cards, and want both to fit inside the same 30%, the figure is $1,000. The page shows both, because websites and landlords use the word "affordable" for either one.

## Three lines, not one

The table gives rent at three shares of income. For the example:

- 25%: $1,250, or $750 after debts. Leaves room for saving, or for a job with uneven pay.
- 30%: $1,500, or $1,000 after debts.
- 40%: $2,000, or $1,500 after debts. Common in expensive cities, and it means cutting back somewhere else.

The 30% line comes from US housing policy. The Department of Housing and Urban Development calls a household cost burdened when housing takes more than 30% of its income, and severely burdened above 50%. Its definition of housing cost includes utilities. If the rent you are looking at does not cover heating and electricity, add them before you compare.

## Checking a flat you have found

Type its rent into Rent to check. For $1,800 on the income above, rent alone takes 36%, rent and debts together take 46%, and $2,700 is left each month before tax and everything else. The last row is the yearly income at which that rent would be exactly 30%: $72,000.

That number is the well-known "40 times the rent" test some US landlords apply, since 12 months divided by 30% is 40. Others ask for three times the monthly rent as monthly income, which is a shade easier to meet and would be $64,800 here. Neither looks at your debts, so you can pass and still be short.

## Where a percentage misleads

The same 30% feels different at different incomes. On $2,500 a month it leaves $1,750 for tax, food and transport. On $12,000 it leaves $8,400. With a low income, work from what must be left over instead of from the share. With a high one, 30% is a ceiling you need not reach.

Income here is before tax. To work from take-home pay, enter that figure, but expect smaller budgets. Deposit, broker's fee, renter's insurance and parking are not included.`,
	features: [
		"Rent at 25%, 30% and 40% of income, with and without debt payments",
		"Check of a specific rent: its share of income and what is left over",
		"Yearly income needed for a rent to be 30%",
		"Monthly or yearly income",
		"Four currencies",
	],
	howToUse: {
		name: "How to find an affordable rent",
		steps: [
			{ name: "Enter income", text: "Type Income before tax and choose whether it is per month or per year. Add the income of anyone who shares the rent." },
			{ name: "Add debt payments", text: "Enter the monthly minimum on student loans, car loans and cards." },
			{ name: "Pick a line", text: "Compare For rent alone with After debt payments in the Three budgets table." },
			{ name: "Test a listing", text: "Put a real rent in Rent to check to see its share of your income." },
		],
	},
	faqs: [
		{ question: "How much rent can I afford on $60,000 a year?", answer: "$1,500 a month at 30%, or $1,250 at 25%. Take off your monthly debt payments if you want both inside that share." },
		{ question: "Is the 30% rule before or after tax?", answer: "Before tax in its usual form. Some advisers apply it to take-home pay, which gives a lower and safer number." },
		{ question: "What salary do I need for $2,000 rent?", answer: "$80,000 a year for it to be 30% of income, which is 40 times the rent." },
		{ question: "Should roommates count their income together?", answer: "Yes if you share one lease, since each of you may owe the whole rent. Otherwise enter only your own income and your part of the rent." },
		{ question: "Is spending 40% of income on rent too much?", answer: "It is above the line HUD uses for cost burden. It can work with little debt and low transport costs, but leaves less for savings and surprises." },
	],
	seoDescription: "See rent at 25%, 30% and 40% of income, before and after debt payments, and check a listing against the 30% rule. Uses income before tax.",
};
