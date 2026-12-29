import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Return on investment is what you gained, divided by what you put in. Invest $10,000, sell for $14,000 and collect $1,000 in dividends on the way, and the gain is $5,000, an ROI of 50%. Over three years that equals 14.47% a year. Both figures appear together, because the first one means little without the second.

## The two formulas

ROI = (value at the end + income − amount invested) ÷ amount invested × 100

Annualized return = ((value at the end + income) ÷ amount invested) ^ (1 ÷ years) − 1

The second is the steady yearly rate that would turn one amount into the other. It is not 50 divided by 3. That would give 16.67%, which ignores that each year's gain also grows.

## The same 50%, two different results

An investment that makes 50% in three years earned 14.47% a year. One that needed ten years for the same 50% earned 4.14%, which a savings product might have matched. When you compare a flat, a fund and a business, look at the annualized line. For less than a year, be careful with it: 5% in one month becomes almost 80% a year on paper, and few investments repeat that twelve times.

## Put every cost in

ROI is easy to flatter by leaving things out. Count these before you type the numbers:

- Amount invested: the price, plus brokerage, stamp duty, legal fees, repairs and anything else you paid in later.
- Value now or at sale: what you receive after selling fees and closing costs.
- Income received: dividends, interest or rent, minus the running costs of earning it.

If you borrowed part of the price, decide which question you are asking. The return on the whole purchase uses the full price. The return on your own cash uses your down payment, with the loan and its interest taken off the sale value.

## Losses

The result can be negative. $10,000 that is worth $8,000 after three years is an ROI of −20%, or −7.17% a year. The lowest possible figure is −100%, when nothing is left.

## Where ROI stops being useful

It assumes one payment at the start and one amount at the end. With several payments, such as a monthly plan, the money was not all invested for the full time and the yearly figure comes out too low. A money-weighted return (XIRR) is the right measure there. The yearly figure also treats income as if it all arrived on the last day, so an investment that paid out early was a little better than shown.

ROI says nothing about risk. Two projects with 14% a year are not equal if one of them could have lost everything.`,
	features: [
		"Total return as a percentage and as an amount",
		"Annualized return for a fair comparison over different periods",
		"Dividends, interest or rent counted as part of the gain",
		"Losses shown with a minus sign, down to −100%",
		"Money back for each unit invested",
		"Works without the years if you only need the total",
	],
	howToUse: {
		name: "How to calculate ROI",
		steps: [
			{ name: "Enter the Amount invested", text: "Include fees and any money you added later." },
			{ name: "Enter Value now or at sale", text: "Use the amount after selling costs. For something you still own, use today's market value." },
			{ name: "Add Income received", text: "Total dividends, interest or rent over the whole period. Leave it empty if there was none." },
			{ name: "Fill in Years held", text: "18 months is 1.5. This gives the Annualized return." },
		],
	},
	faqs: [
		{ question: "What is a good ROI?", answer: "Compare it with what the same money would have earned elsewhere over the same years, at a similar risk. A bank deposit or a broad share index is a common yardstick." },
		{ question: "Is annualized ROI the same as CAGR?", answer: "Yes when there is no income in between. Both are the steady yearly rate from the first value to the last." },
		{ question: "How do I calculate marketing ROI?", answer: "Put the campaign cost under Amount invested, and the profit it brought in, before the campaign cost, under Value now or at sale. Do not use revenue, or the result will look far too good." },
		{ question: "What does an ROI of 100% mean?", answer: "Your money doubled. You got back the original amount and the same again." },
		{ question: "Does it include inflation or tax?", answer: "No. Take tax off the final value yourself if you know it. For inflation, compare the yearly return with the average price rise over the period." },
	],
	seoDescription: "Calculate return on investment with dividends or rent included, and the annualized rate for any holding period. Handles losses and shows the gain in money.",
};
