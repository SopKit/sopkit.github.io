import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `₹5,000 a month for 10 years, at an expected 12% a year, comes to about ₹11,61,695. Your own instalments are ₹6,00,000 of that and the estimated gain is ₹5,61,695. Enter your amount, return and period to see the same for your SIP, with the value at the end of each year.

## How the estimate is made

Every instalment is treated as invested on the first day of its month and left to grow until the end. The monthly return is the yearly figure divided by 12, so 12% becomes 1%. This is the method most Indian SIP calculators use, which makes the results easy to compare.

Value = P × ((1 + i)^n − 1) ÷ i × (1 + i)

P is the instalment, i the monthly return and n the number of instalments. If your SIP date is at the end of the month, choose that under Money is invested. The example then gives ₹11,50,193, because each instalment works for one month less.

## If your 12% is a CAGR

A return of 1% a month compounds to 12.68% a year, not 12%. Fund factsheets quote CAGR, which is a true yearly rate. If that is where your number came from, read the row "If 12% is the fund's CAGR". It uses 0.949% a month and gives ₹11,20,179 for the example, about ₹41,500 less. Over 20 or 30 years this gap grows large, so it is worth knowing which rate you typed.

## Years count for more than the amount

- ₹5,000 a month for 10 years: ₹11,61,695
- ₹10,000 a month for 10 years: ₹23,23,391
- ₹5,000 a month for 20 years: ₹49,95,740

The second and third plans both cost ₹12,00,000. Starting ten years earlier is worth more than twice as much as doubling the instalment.

## The return is a guess

No equity fund pays a steady 12%. Prices fall in some years, and a fall near the end hurts most, because by then nearly all your money is in the fund. Run the numbers again with a lower return before you rely on them: at 10% the ten-year example gives ₹10,32,760, and at 8% it gives ₹9,20,828.

## Outside the calculation

- Tax on gains when you sell, and exit load.
- Missed instalments and pauses.
- Raising the instalment each year. The step-up SIP calculator does that.
- The expense ratio. Published fund returns already have it taken out, so do not subtract it again.
- Inflation. A sum twenty years away buys far less than the same sum today.`,
	features: [
		"Estimated value, amount invested and gain for any monthly SIP",
		"Second figure for people who start from a fund's CAGR",
		"Instalments at the start or the end of the month",
		"Value after each year in a table",
		"Part years such as 2.5, and periods up to 60 years",
		"Whole result copied with one button",
	],
	howToUse: {
		name: "How to estimate SIP returns",
		steps: [
			{ name: "Type the Monthly investment", text: "₹500, 5,000 or 1 lakh are all read correctly." },
			{ name: "Set the Expected return", text: "Choose a cautious yearly percentage. Past returns of a fund are no promise." },
			{ name: "Set the Time period", text: "Enter the number of years. Half years are allowed." },
			{ name: "Check the timing", text: "Leave Money is invested at the start of each month unless your SIP date is near the end." },
		],
	},
	faqs: [
		{ question: "What will ₹10,000 a month become in 15 years?", answer: "About ₹50,45,760 at 12% a year, from ₹18,00,000 invested. If the 12% is a CAGR, about ₹47,59,314." },
		{ question: "How much SIP do I need for ₹1 crore in 20 years?", answer: "Roughly ₹10,000 a month if the investment earns 12% a year throughout. At lower returns you need more, so test a few rates." },
		{ question: "Why do two SIP calculators give different answers?", answer: "They differ in two choices: whether the instalment goes in at the start or the end of the month, and whether the yearly return is divided by 12 or converted as a CAGR. This page shows the result for each." },
		{ question: "Is a SIP return the same as interest?", answer: "No. Interest on a deposit is agreed in advance. A SIP buys fund units whose price moves every day, and it can be worth less than you paid in." },
		{ question: "Can I use it for a SIP in stocks or gold?", answer: "Yes, if you invest a fixed amount each month and can name an expected yearly return. The formula does not depend on what you buy." },
	],
	seoDescription: "Estimate what a monthly SIP could be worth. ₹5,000 a month for 10 years at 12% is about ₹11.62 lakh. Shows the gain, a CAGR version and every year's value.",
};
