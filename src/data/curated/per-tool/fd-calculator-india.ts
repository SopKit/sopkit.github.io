import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A fixed deposit of ₹1,00,000 at 7% for 5 years grows to ₹1,41,478, because Indian banks add the interest every quarter. Enter your own amount, rate and period to see the maturity value, or the interest you would be paid each month or quarter.

## How banks count the interest

For deposits longer than six months the common method is M = P × (1 + R/400)^n, where n is the number of full quarters. Days left over after the last quarter earn simple interest on the amount reached by then. Deposits of up to 180 days earn simple interest only.

Take ₹5,00,000 at 7.25% for 444 days, a period many banks advertise. That is four quarters and 79 days, and the page gives ₹5,45,678.

The formula was compared with figures the banks print themselves. Kotak Mahindra Bank shows ₹2,68,978 for ₹2,00,000 at 10% over 3 years, and IndusInd Bank shows ₹1,08,243 for ₹1,00,000 at 8% over 1 year. Both agree to the rupee.

## Taking the interest as income

Choose Every month or Every quarter if you want to live on the interest. ₹5,00,000 at 7.25% pays ₹9,063 a quarter or ₹3,003 a month. Three monthly payments are a little less than one quarterly payment, since the bank hands them over early. The deposit itself does not grow, so the total interest is lower than with a cumulative deposit.

## Tax on the interest

Interest is added to your income and taxed at your slab rate, whether or not the bank deducts anything. A bank deducts TDS at 10% once it pays you more than ₹50,000 of interest in a tax year, or ₹1,00,000 if you are 60 or older. The result tells you which side of the limit your largest year is on. If your total tax for the year is nil, you can give the bank a declaration so that it does not deduct.

## Why your bank's figure may differ by a few rupees

Banks count the real days between two dates, and some treat leap years separately. Here a month is 365/12 days, because no start date is asked. Use the bank's own receipt for the exact amount.`,
	features: [
		"Quarterly compounding, checked against published bank examples",
		"Period in years, months and days, so 444-day offers work",
		"Monthly payouts at the discounted rate banks use",
		"Effective yearly yield to compare two deposits",
		"Year-by-year interest and balance",
		"Tells you if a year's interest passes the TDS limit",
	],
	howToUse: {
		name: "How to calculate FD maturity",
		steps: [
			{ name: "Type the deposit and rate", text: "Use the yearly rate your bank offers for that period, including any extra for senior citizens." },
			{ name: "Set the period", text: "Fill in Years, Months and Days. Unused boxes can stay at 0." },
			{ name: "Pick when interest is paid", text: "At maturity compounds it. Every quarter and Every month pay it out." },
			{ name: "Read the yearly table", text: "It shows how much interest each year adds, which you need for tax planning." },
		],
	},
	faqs: [
		{ question: "How much is ₹1 lakh in an FD for 1 year at 8%?", answer: "₹1,08,243 with quarterly compounding, which is an effective yield of 8.24%." },
		{ question: "What happens if I close the FD early?", answer: "Banks pay the rate that applied to the period you completed, usually minus a penalty of up to 1%. Enter that lower rate and the shorter period to estimate it." },
		{ question: "Is a longer FD always better?", answer: "Not always. Banks often pay their best rate for a period of one to three years. Compare the effective yearly yield of both offers." },
		{ question: "Is my deposit safe if the bank fails?", answer: "DICGC insures up to ₹5 lakh for each depositor in each bank, interest included. A higher limit has been proposed, so check dicgc.org.in for the one in force." },
		{ question: "Does the 5-year tax-saving FD work the same way?", answer: "The interest does. The deposit is locked for 5 years, and the deduction of up to ₹1.5 lakh is available only in the old tax regime." },
	],
	seoDescription: "Work out the maturity value of a fixed deposit with quarterly compounding, or its monthly and quarterly payout, plus yearly interest and the TDS limit.",
};
