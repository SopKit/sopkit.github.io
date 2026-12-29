import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Put ₹5,000 a month into the National Pension System from age 30 to 60, and at a 10% yearly return the corpus is about ₹1.14 crore. You would have paid in ₹18,00,000. What you can do with that money depends on rules that changed in December 2025, and the second half of the form applies them.

## The smallest annuity is now 20% for most people

For years everyone had to spend 40% of the corpus on an annuity. Under PFRDA's amended exit regulations, notified on 12 December 2025, that remains so for government employees and staff of public sector undertakings. People who opened NPS themselves, or have it through a private employer, need only 20%.

- With a corpus of ₹8 lakh or less, you may take all of it at once.
- Between ₹8 lakh and ₹12 lakh there is an extra choice: up to ₹6 lakh at once, and the rest in payouts over at least six years or as an annuity.
- Above ₹12 lakh the 20% or 40% minimum applies.

## More cash now, or more pension later

Taking the smaller annuity has two costs. Compare them on the ₹1,13,96,627 of the example, at an annuity rate of 6%:

- 40% annuity: lump sum ₹68,37,976, all free of tax, and a pension of ₹22,793 a month
- 20% annuity: the same tax-free ₹68,37,976, another ₹22,79,325 that is taxed as income, and a pension of ₹11,397 a month

Only 60% of the corpus is exempt from tax. The limit was not raised when the annuity share came down, so the extra 20% is added to your income of that year. Rules on this may still change before you retire.

The pension itself is taxed as income in the year you receive it.

## How the corpus is projected

Contributions are treated as paid on the first of each month and grow at one twelfth of the yearly return. The return is your own assumption: NPS invests in shares, company bonds and government bonds, and nobody can promise 10%. At 8% the same plan ends at ₹75,01,476. Starting at 40 instead of 30, still at 10%, gives ₹38,28,485.

If you already have an NPS account, enter its value under NPS balance today. ₹2,00,000 today adds almost ₹40 lakh to the example by age 60.

## Annuity rates

The rate is fixed when you buy the annuity from a life insurer, and lasts for life. It depends on your age, the interest rates of that day, and the plan: one that returns the purchase price to your family pays less each month than one that ends with you. The 6% in the form is only a starting point.

## Leaving before 60

An early exit normally means 80% in an annuity, unless the corpus is ₹5 lakh or less. The calculator does not model that case and says so when you enter an exit age below 60. Partial withdrawals, fund charges and Tier II accounts are left out as well.`,
	features: [
		"Corpus at any exit age from 19 to 85",
		"Current minimum annuity for private and government accounts",
		"Tax-free and taxable parts of the lump sum shown apart",
		"Monthly pension from an annuity rate you choose",
		"Counts a balance you already have",
		"Explains the options below ₹8 lakh and ₹12 lakh when they apply",
	],
	howToUse: {
		name: "How to estimate your NPS corpus and pension",
		steps: [
			{ name: "Choose Your NPS account is", text: "Private covers accounts you opened yourself and those from a company. Government covers central, state and PSU jobs." },
			{ name: "Enter what goes in", text: "Type the Monthly contribution with your employer's share, and the balance you have now." },
			{ name: "Set the ages and return", text: "Fill in Your age, Age when you exit and a return you consider realistic." },
			{ name: "Decide on the annuity", text: "Try different values under Share for the annuity and watch the lump sum and the pension move." },
		],
	},
	faqs: [
		{ question: "Can I withdraw 80% of my NPS at 60?", answer: "Yes, if you are not in a government or PSU account. 60% of the corpus is tax-free and the other 20% is taxed at your slab rate." },
		{ question: "How much pension does ₹1 crore in NPS give?", answer: "It depends on the part you put in an annuity. ₹40 lakh at 6% pays ₹20,000 a month before tax, and ₹20 lakh pays ₹10,000." },
		{ question: "What is a good return to assume for NPS?", answer: "There is no fixed answer. Look at the long-term figures of your own scheme and pension fund, then run the numbers with a return two points lower as well." },
		{ question: "Can I stay in NPS after 60?", answer: "Yes, up to age 85. You can go on contributing, or just leave the money invested and take it out later." },
		{ question: "Does it cover the Unified Pension Scheme?", answer: "No. UPS pays central government staff an assured pension based on salary and years of service, so it needs a different calculation." },
	],
	seoDescription: "Estimate your NPS corpus and monthly pension under the exit rules of December 2025: 20% annuity for private accounts, 40% for government, and the tax on each.",
};
