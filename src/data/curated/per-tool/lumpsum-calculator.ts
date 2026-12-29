import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A lumpsum calculator tells you what a one-time investment could be worth later if it earns the same return every year. ₹5,00,000 at 12% a year becomes ₹15,52,924 after 10 years, of which ₹10,52,924 is growth. The second tab, Reach a target, runs the sum backwards and tells you how much to invest today.

## The formula, and part years

Future value = amount × (1 + return) ^ years. For the example, 1.12 multiplied by itself ten times is 3.1058, and 3.1058 × ₹5,00,000 gives the result above.

The years do not have to be whole. Put 2 in Years and 6 in Extra months, and the power becomes 2.5: ₹5,00,000 at 12% is then ₹6,63,766. The return is treated as a true yearly rate, the way CAGR is quoted, so nothing is compounded half-yearly or monthly on top of it.

## What the result buys

At 5% inflation, that ₹15,52,924 buys what ₹9,53,361 buys now. It is tempting to subtract 5 from 12 and call the real return 7%. The correct figure divides the two growth factors, 1.12 ÷ 1.05, and comes to 6.67% a year. Clear the inflation field if you only want the plain numbers.

## Working back from a target

To have ₹1 crore in 10 years at 12%, you would invest ₹32,19,732 today. That assumes ₹1 crore on the day you spend it. If you mean something that costs ₹1 crore at present prices, set The target is to In today's prices. At 5% inflation the target becomes ₹1,62,88,946 and the investment needed rises to ₹52,44,605. Choosing the wrong one of these two leaves a large gap, so check it first. The result also gives the monthly SIP that would reach the same target.

## One payment or a monthly SIP

The comparison takes the same total and spreads it evenly. ₹5,00,000 over 10 years is ₹4,167 at the start of each month. At a steady 12% the SIP ends at ₹9,33,483, which is ₹6,19,441 behind the lump sum. That is not because a SIP earns a worse return. Its instalments are invested for about half the period on average, while the lump sum is invested for all of it.

A steady return hides the real risk of a single payment, which is a fall just after you invest. The second row of the table shows a 20% fall in year 1 with 12% a year after that:

- Over 10 years the lump sum still leads, ₹11,09,232 against ₹9,09,094.
- Over 3 years the SIP leads, ₹5,61,549 against ₹5,01,760.

So the length of the period matters as much as the choice itself. The comparison counts money waiting for its SIP date as earning nothing. If yours would sit in a savings account or a liquid fund, the true gap is smaller.

SopKit's separate SIP calculator divides the yearly return by 12, which gives a slightly higher figure for the same SIP. Here both sides use the same yearly growth, so that the comparison is fair.

## How sure is the number?

It is only as good as the return you typed. The table named If the return turns out different repeats your sum at rates from 6 points lower to 4 points higher. For the example, 6% a year gives ₹8,95,424 and 16% gives ₹22,05,718. Plan with the lower rows and treat the higher ones as luck.

Doubling time makes rates easier to compare. At 12% money doubles in 6.1 years, and at 6% it takes 11.9. The rule of 72 (divide 72 by the rate) gives 6 and 12, close enough for mental arithmetic, but it drifts at high rates: at 50% the rule says 1.4 years and the exact answer is 1.7.

## Not included

- Tax on the gain when you sell, exit load and transaction charges.
- Money added or taken out along the way. For regular withdrawals use the SWP calculator, and for a SIP that rises each year use the step-up SIP calculator.
- Year-to-year swings. A market-linked fund will not follow the smooth path in the yearly table.

No return shown here is promised by anyone. Mutual fund returns depend on markets, and the final value can be lower than the amount you put in.`,
	features: [
		"Future value, gain, growth multiple and doubling time for any one-time amount",
		"Reach a target mode that finds the amount to invest now, with the target in future or today's prices",
		"Periods in years and months, from 1 month to 60 years and 11 months",
		"Side-by-side comparison with a monthly SIP of the same total, including a 20% fall in the first year",
		"Results at six return rates around your own",
		"Yearly table with values after inflation, ready to download as CSV",
		"Rupee amounts in lakh and crore, or dollars, euros and pounds with their own digit grouping",
	],
	howToUse: {
		name: "How to calculate a lumpsum return",
		steps: [
			{ name: "Pick what to work out", text: "Choose Grow an amount to project an investment, or Reach a target to find how much to invest now." },
			{ name: "Enter the amount", text: "Type Amount to invest now or Target amount, as 500000, 5,00,000 or 5 lakh. For a target, set The target is to say whether it is in today's prices." },
			{ name: "Set the period and rates", text: "Fill in Years, Extra months if needed, Expected return and Inflation." },
			{ name: "Read the result", text: "The large figure is your answer. Under it are the gain, the value in today's money and the time to double." },
			{ name: "Test the assumption", text: "Compare the rows in If the return turns out different, then check Lump sum or monthly SIP before you decide how to invest." },
		],
	},
	faqs: [
		{ question: "What is ₹5 lakh worth after 10 years at 12%?", answer: "₹15,52,924 at a constant 12% a year. At 8% it would be ₹10,79,462, and markets rarely return the same figure each year." },
		{ question: "Is a lumpsum better than a SIP?", answer: "At a steady return above zero the lump sum ends higher, because all the money is invested from the first day. If prices fall soon after you invest, a SIP loses less and can finish ahead over short periods. If your money arrives monthly, a SIP is the natural fit." },
		{ question: "How much should I invest now to get ₹1 crore in 10 years?", answer: "₹32,19,732 at 12% a year, or ₹46,31,935 at 8%. If you want ₹1 crore in today's prices at 5% inflation, the 12% figure rises to ₹52,44,605." },
		{ question: "What return should I enter for a mutual fund?", answer: "There is no correct number, because future returns are unknown. Look at the fund's rolling returns over a period as long as yours, enter something below the average, and read the lower rows of the return table." },
		{ question: "Does the calculator deduct tax or exit load?", answer: "No. The gain shown is before tax and charges, so the amount in your hands will be lower." },
		{ question: "Why do some calculators show a slightly higher value?", answer: "They may compound monthly or half-yearly, which turns 12% into an effective 12.68% or 12.36%. This calculator treats the return as a yearly growth rate, as CAGR figures are." },
	],
	seoDescription: "Lumpsum calculator for one-time investments: future value, value after inflation, amount needed for a target, SIP comparison and results at six return rates.",
};
