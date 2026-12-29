import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `On a salary of ₹15,00,000 the income tax for 2026-27 is ₹97,500 in the new regime. In the old regime, with ₹2,97,500 of deductions, it is ₹1,64,580. The page starts with this case. Enter your own income and deductions and it names the regime with the lower tax, shows by how much, and lists each step.

## How much you must deduct before the old regime wins

This is the question behind the comparison, so the result answers it directly. These are the old-regime deductions, on top of the standard one, at which the two bills are equal for someone below 60:

- Salary ₹10 lakh: about ₹4.5 lakh
- Salary ₹15 lakh: about ₹5.44 lakh
- Salary ₹20 lakh: about ₹7.08 lakh
- Salary from about ₹25 lakh to ₹50 lakh: ₹8 lakh

Few people reach these amounts without both a large HRA exemption and a home loan. One who does: salary ₹20,00,000, ₹1,50,000 in 80C, ₹25,000 health insurance, ₹50,000 of own NPS, ₹2,00,000 home loan interest, ₹3,00,000 HRA exemption and ₹2,500 professional tax. The old regime then costs ₹1,86,420 against ₹1,92,400. With an HRA exemption of ₹2,40,000 instead, the new one is cheaper.

## The two sets of slabs

New regime, the same for every age:

- Nil up to ₹4 lakh, then 5% to ₹8 lakh and 10% to ₹12 lakh
- 15% to ₹16 lakh, 20% to ₹20 lakh, 25% to ₹24 lakh and 30% beyond

Old regime:

- Nil up to ₹2.5 lakh, or ₹3 lakh from age 60 and ₹5 lakh from age 80
- 5% up to ₹5 lakh, 20% up to ₹10 lakh and 30% beyond

The Finance Act 2026 left these rates as they were.

## Zero tax, and the step just above it

The new regime cancels up to ₹60,000 of tax when taxable income is ₹12 lakh or less. With the ₹75,000 standard deduction, a salary of ₹12,75,000 pays nothing. At ₹13,00,000 the tax is ₹26,000 rather than ₹66,300, because the tax before cess may not exceed the ₹25,000 by which the taxable income passes ₹12 lakh. In the old regime the rebate ends at ₹5 lakh of taxable income and nothing softens the step.

## New section numbers

The Income-tax Act, 2025 replaced the 1961 Act on 1 April 2026. 80C is now section 123, the extra NPS deduction 80CCD(1B) is section 124 and 80D is section 126. The amounts did not change. "Tax year 2026-27" takes the place of the old pair of financial year and assessment year.

## What it does not work out

- Capital gains, lottery and online game winnings, which have their own rates.
- Your employer's NPS contribution, which is deductible in both regimes.
- Non-residents, who do not get the rebate.
- TDS already deducted, advance tax and interest for late payment.

Business owners can use it for the size of the tax, but the rules on switching regimes are stricter for them than for employees. This is an estimate and does not replace the return form or a tax adviser.`,
	features: [
		"Old and new regime for tax year 2026-27, side by side",
		"The amount of deductions at which the old regime starts to pay off",
		"Legal limits applied to 80C, 80D, NPS, home loan interest and professional tax",
		"Slabs for age 60 and age 80 in the old regime",
		"Rebate, marginal relief, surcharge and 4% cess shown on separate lines",
		"Taxable income and tax rounded to ₹10, as in a return",
	],
	howToUse: {
		name: "How to compare the old and new tax regime",
		steps: [
			{ name: "Enter Gross salary or pension", text: "Use the yearly gross from your payslips, not the CTC. Put interest, rent or freelance profit under Other income." },
			{ name: "Choose Your age", text: "From 60 the old regime has a higher tax-free amount." },
			{ name: "Fill in the deductions", text: "Clear the sample figures you do not have. For HRA enter the exempt part only." },
			{ name: "Read the result", text: "The panel names the cheaper regime and what you save in a year." },
			{ name: "Check the steps", text: "The table How each figure is reached goes from income to Tax to pay for each regime." },
		],
	},
	faqs: [
		{ question: "Which regime is better for a ₹12 lakh salary?", answer: "The new one. It charges nothing at that salary, while the old regime needs about ₹6.5 lakh of deductions to match that." },
		{ question: "Is the standard deduction the same in both?", answer: "No. It is ₹75,000 in the new regime and ₹50,000 in the old one. The calculator subtracts it for you, so do not enter it." },
		{ question: "What happens if I choose neither regime?", answer: "You are taxed under the new one, which is the default. A salaried person can still choose the old regime in the return, if it is filed by the due date." },
		{ question: "Do I need to enter my PF?", answer: "Yes, as part of 80C investments, but only your own share. The employer's share does not count." },
		{ question: "Does it work for the 2025-26 return?", answer: "The slabs, rebate and standard deduction were the same that year, so the result fits. Form names and section numbers differ." },
		{ question: "When does surcharge start?", answer: "At a taxable income above ₹50 lakh, at 10% of the tax. A salary of ₹60,00,000 pays ₹15,52,980 in the new regime with it included." },
	],
	seoDescription: "Compare old and new regime tax for 2026-27 with your own deductions. See which is lower, the full working, and how much you must deduct before the old one wins.",
};
