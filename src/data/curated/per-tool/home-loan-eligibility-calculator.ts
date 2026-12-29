import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `With a take-home income of ₹80,000 a month and ₹10,000 of existing EMIs, you could expect a home loan of about ₹35.87 lakh at 8% for 20 years. That assumes the bank lets all your EMIs together reach 50% of income: half of ₹80,000 is ₹40,000, less the ₹10,000 you already pay, which leaves room for an EMI of ₹30,000.

Banks call that share FOIR, the fixed obligation to income ratio. No regulator sets one number for it. Each lender has its own, and often allows more to higher earners, so Share of income for all EMIs is a box you can change. At 40% the same person gets ₹26.30 lakh.

## Two limits, and the smaller one wins

Income is only the first limit. The Reserve Bank of India also caps the loan as a share of the property's value:

- up to 90% when the loan is ₹30 lakh or less
- up to 80% for loans above ₹30 lakh and up to ₹75 lakh
- up to 75% above ₹75 lakh

Enter a Property price and both limits are worked out. For a ₹40 lakh flat, the cap is ₹32 lakh, so the person above cannot borrow the full ₹35.87 lakh against it. The EMI comes down to ₹26,766 and at least ₹8 lakh has to come from savings. Stamp duty and registration are on top. Banks may not count them in the property's cost unless the home costs ₹10 lakh or less.

The slabs create odd corners. For a ₹35 lakh home, 90% would be ₹31.5 lakh, which falls in the 80% slab, and 80% is only ₹28 lakh. The most a bank can lend is then ₹30 lakh, the top of the first slab.

## How to raise the figure

Clearing a loan helps more than people expect. If the ₹10,000 EMI above were closed, eligibility would go from ₹35.87 lakh to ₹47.82 lakh. Adding an earning co-applicant also lifts income directly.

A longer tenure helps less each time. In the example, 15 years gives ₹31.39 lakh, 20 years ₹35.87 lakh and 30 years ₹40.89 lakh, while total interest goes from ₹22.61 lakh to ₹67.11 lakh. The tenure table shows this trade for your own numbers. Tenure is also limited by age, since most lenders want the loan finished around retirement.

One point on the rate moves the result too: at 9% instead of 8% the loan falls to ₹33.34 lakh. Home loan rates in India usually float, so leave some margin.

## What a bank checks that this page cannot

Credit score, employer, job history, age, how much of your pay is variable, and the legal papers and valuation of the property. The valuer's figure can be lower than the price you agreed. Treat the answer as a figure to plan with, and ask for a sanction letter before you pay a booking amount.`,
	features: [
		"Loan amount from income, existing EMIs, rate and tenure",
		"Adjustable share of income, so you can match your bank's own FOIR",
		"RBI loan-to-value limit applied when you enter a property price",
		"Minimum own contribution for the chosen property",
		"Table of loan, EMI and total interest for 10 to 30 years",
		"Amounts accepted as 80000, 80,000 or 12 lakh",
	],
	howToUse: {
		name: "How to check home loan eligibility",
		steps: [
			{ name: "Enter income and EMIs", text: "Type Monthly take-home income, with a co-applicant's if you have one, and Existing EMIs a month." },
			{ name: "Set the loan terms", text: "Enter the Interest rate the lender quoted and the Tenure in years." },
			{ name: "Match the bank's limit", text: "Change Share of income for all EMIs if the lender told you its own percentage." },
			{ name: "Add the property", text: "Fill in Property price to see whether your income or the RBI limit decides the loan." },
		],
	},
	faqs: [
		{ question: "How much home loan can I get on a ₹50,000 salary?", answer: "About ₹29.89 lakh at 8% for 20 years with no other EMIs, if the lender allows 50% of take-home pay. At a 40% limit it is about ₹23.91 lakh." },
		{ question: "Is eligibility based on gross or net salary?", answer: "Many lenders start from take-home pay, and some use gross pay with a different percentage. Enter the income your lender uses together with that lender's percentage." },
		{ question: "Can I get a 100% home loan?", answer: "No. RBI rules stop banks at 90% of the property value for loans up to ₹30 lakh, and at 80% or 75% for larger ones." },
		{ question: "Do credit card bills count as an existing EMI?", answer: "A card you clear in full each month usually does not. Card balances converted to EMIs do, so include those." },
		{ question: "Does my spouse's income increase the loan?", answer: "Yes, if your spouse joins as a co-applicant. Add both take-home incomes and both sets of EMIs." },
		{ question: "Why did the bank offer less than this?", answer: "Common reasons are a lower income share, a shorter tenure because of age, bonus or overtime left out of income, or a valuation below the sale price." },
	],
	seoDescription: "Estimate a home loan from take-home pay, existing EMIs, rate and tenure, with the RBI 90/80/75% property limit applied. Your bank may use its own ratio.",
};
