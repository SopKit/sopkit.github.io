import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Compound interest is interest that earns interest. $10,000 at 7% a year, with interest added every month, grows to $20,096.61 in 10 years. Simple interest at the same rate would stop at $17,000. Add $100 at the end of each month as well, which is what the page starts with, and the future value is $37,405.09: $22,000 paid in and $15,405.09 of interest.

## The formula

Future value = P × (1 + r ÷ m)^(m × t)

P is the starting amount, r the yearly rate as a decimal, m the number of times a year interest is added, and t the years. Regular additions are followed one by one, each growing for the time it is actually in the account.

## Does daily compounding matter?

Less than adverts suggest. The same $10,000 at 7% for 10 years ends at:

- $19,671.51 with interest added once a year
- $19,897.89 twice a year
- $20,015.97 every quarter
- $20,096.61 every month
- $20,136.18 every day

From yearly to monthly you gain $425 in ten years. From monthly to daily, about $40. A rate half a point higher beats any change in frequency. The Effective yearly rate line turns each case into one comparable number: 7% added monthly is 7.229% a year.

## Matching a real account

Indian banks normally add interest to fixed deposits every quarter. For ₹1,00,000 at 8% over 5 years, choose Every quarter and rupees, clear the additions, and you get ₹1,48,594.74. Savings accounts in the US and UK often add interest monthly. Bonds commonly pay twice a year.

Banks quote either the nominal rate or the effective one (APY in the US, AER in the UK). If you only have APY or AER, enter it with interest added once a year.

## Start or end of the period

Money added on the first day of a month earns that month's interest. Switch Added at the to Start of each period and the opening example rises to $37,506.06. The difference equals one extra month of growth on every payment.

When you add money more often than interest is credited, for example monthly deposits in an account with yearly interest, each deposit earns a matching part of the year's growth. Some banks pay simple interest or nothing for part periods, so their statement may be slightly lower.

## What the result leaves out

The rate is held constant. Tax on interest, account fees and rising prices are not taken off. For an investment whose value moves, treat the answer as an illustration of the rate you typed, not as a forecast.`,
	features: [
		"Interest added yearly, half-yearly, quarterly, monthly or daily",
		"Regular additions every month, quarter or year",
		"Additions counted from the start or the end of the period",
		"Effective yearly rate for comparing accounts",
		"Table of money paid in, interest and value for each year",
		"Dollars, rupees, pounds and euros with matching digit grouping",
	],
	howToUse: {
		name: "How to work out compound interest",
		steps: [
			{ name: "Fill in the first panel", text: "Enter the Starting amount, the Interest rate and the Years." },
			{ name: "Choose how often Interest is added", text: "Your bank's terms say whether it is monthly, quarterly or yearly." },
			{ name: "Add regular deposits", text: "Type an Amount added and pick How often. Leave it empty for a single deposit." },
			{ name: "Read Future value", text: "You pay in and Interest earned show how much of it is your own money." },
		],
	},
	faqs: [
		{ question: "How long does money take to double?", answer: "Divide 72 by the rate for a close estimate. At 7% that is a little over 10 years, which the $10,000 example confirms." },
		{ question: "What is the difference between APR and APY?", answer: "APR is the plain yearly rate. APY includes the effect of interest being added during the year. 7% APR added monthly is 7.229% APY." },
		{ question: "Can I use it for debt?", answer: "Yes, for a balance you do not pay down. A credit card charging 24% with daily interest grows the same way. For a loan with fixed instalments use the EMI calculator." },
		{ question: "How do I calculate it in Excel?", answer: "=10000*(1+0.07/12)^(12*10) gives the single deposit. With additions use =FV(0.07/12,120,-100,-10000)." },
		{ question: "Why is my bank's interest a few cents different?", answer: "Banks count exact days and round each credit to the cent. Here every month is one twelfth of a year and rounding happens once, at the end." },
	],
	seoDescription: "Compound interest with yearly, quarterly, monthly or daily compounding and regular additions. See the future value, interest earned and effective yearly rate.",
};
