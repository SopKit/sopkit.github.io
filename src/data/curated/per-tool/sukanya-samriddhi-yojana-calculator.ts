import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `₹1,50,000 a year in a Sukanya Samriddhi account, paid in by 5 April each year, grows to about ₹71.82 lakh when the account matures after 21 years. You pay ₹22,50,000 over the first 15 years. The other ₹49,32,127 is interest at 8.2%, the rate for October to December 2026.

## Fifteen years of deposits, twenty-one of interest

The account has two phases. For 15 years you deposit something every year. For the next six you deposit nothing, and the balance goes on earning. In the example it stands at ₹44,75,994 after year 15, and the quiet years add another ₹27,06,133. The table under the result shows every year of both phases.

Maturity is counted from the day the account is opened, not from her birthday. A girl who is 5 at opening is 26 at maturity, and one who is 9 is 30.

## The day of the month matters

Interest is worked out for each calendar month on the lowest balance between the 5th and the last day. A deposit on 6 April therefore earns nothing for April. For ₹1,50,000 a year at 8.2%:

- One deposit by 5 April: ₹71,82,127
- Twelve deposits of ₹12,500 by the 5th of each month: ₹69,32,655
- One deposit late in March: ₹66,37,825

The deposits are the same in all three. The last one gives up about ₹5.4 lakh, because each payment starts to earn almost a year later.

## Smaller amounts

You do not need the maximum. ₹1,000 a month becomes ₹5,54,613 and ₹5,000 a month becomes ₹27,73,058. The minimum is ₹250 a year. Miss it and the account counts as being in default, until you pay the ₹250 and a ₹50 penalty for each missed year.

## Who can open one

- A parent or legal guardian, for a resident girl younger than 10.
- One account for each girl, in at most two daughters' names. Twins and triplets are an exception.
- At a post office or an authorised bank, and it can be moved between them.

## Getting money out early

Once she is 18, or has passed class 10, up to half of the previous year's closing balance can be taken for her education. The account can be closed early for her marriage from the age of 18. Neither case is in the calculation, and a withdrawal lowers the final amount.

## Two cautions

The government sets the rate every quarter. It has been lower than 8.2% in the past, and one rate for all 21 years is a simplification, so try 7.5% too. And although the interest and the maturity amount are tax-free, the deduction for deposits under 80C (now section 123) exists only in the old tax regime.`,
	features: [
		"Maturity value after 21 years with 15 yearly deposits",
		"Yearly, monthly and late deposits compared under the 5th-of-the-month rule",
		"Starts from the 8.2% rate now in force and shows when it was checked",
		"Her age at maturity",
		"Checks the ₹250 and ₹1,50,000 limits and the age limit of 10",
		"Deposit, interest and balance for each of the 21 years",
	],
	howToUse: {
		name: "How to calculate Sukanya Samriddhi maturity",
		steps: [
			{ name: "Enter Deposit each year", text: "Type the total for a financial year. For a monthly plan, multiply by 12." },
			{ name: "Choose when You deposit", text: "Pick by 5 April, every month by the 5th, or after 5 March." },
			{ name: "Check the Interest rate", text: "Keep the current rate, or enter a lower one to be careful." },
			{ name: "Enter Her age at opening", text: "It sets the age shown with the maturity value." },
		],
	},
	faqs: [
		{ question: "How much will ₹1,000 a month in SSY give?", answer: "About ₹5,54,613 after 21 years at 8.2%, from deposits of ₹1,80,000." },
		{ question: "Do I have to deposit for 21 years?", answer: "No. Deposits are allowed for 15 years from opening. The account then earns interest without deposits until it matures." },
		{ question: "Can I deposit more than ₹1.5 lakh?", answer: "No. Anything above ₹1,50,000 in a financial year earns no interest and is sent back." },
		{ question: "Is Sukanya Samriddhi better than PPF?", answer: "The rate is higher at present, 8.2% against 7.1%, and both are tax-free. SSY is only for girls under 10 at opening and locks the money for longer." },
		{ question: "What happens if the rate changes?", answer: "The new rate applies to the whole balance from that quarter on. It is not fixed on the day you open the account." },
	],
	seoDescription: "Work out the Sukanya Samriddhi maturity amount at 8.2%, with yearly or monthly deposits, the interest for all 21 years and her age when the account matures.",
};
