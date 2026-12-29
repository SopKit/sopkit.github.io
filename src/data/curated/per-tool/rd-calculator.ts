import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `₹5,000 a month in a five-year recurring deposit at 6.7% matures at ₹3,56,829. You pay in ₹3,00,000 and earn ₹56,829. The rate in the example is the post office RD rate for October to December 2026.

Switch to Deposit needed to go the other way. To have ₹5,00,000 at the end of the same five years, you would deposit ₹7,007 a month.

## Why ₹3 lakh does not earn 6.7% for five years

A lump sum of ₹3,00,000 at the same rate would grow to ₹4,18,220. The RD earns far less because the money arrives in pieces. Your first instalment earns interest for 60 months and your last for one. On average each rupee is in the account for about two and a half years. The rate is the same, the time is not.

You can see it in the yearly table. In the first year ₹60,000 of deposits earns ₹2,210. In the fifth year the account grows by ₹81,150, and ₹21,150 of that is interest.

## The bank formula

Indian banks and the post office compound RD interest every quarter. An instalment held for m months grows by (1 + rate ÷ 4) to the power m ÷ 3, and the maturity amount is the sum for all instalments. Written as one line:

M = P × ((1 + i)^n − 1) ÷ (1 − (1 + i)^(−1/3))

Here i is the yearly rate divided by 400, and n is the number of quarters. For ₹1,000 a month at 6.7% for 60 months it gives ₹71,366, the figure published for the post office scheme. A SIP calculator set to the same rate shows a little more, because it compounds monthly.

## Before you open one

- The rate is fixed on the day you open the account, so a later cut does not touch it. A later rise does not help either.
- Paying an instalment late usually brings a small charge. Several missed months can close or freeze the account.
- Closing early costs something. State Bank of India, for example, lists a penalty of 0.50% for deposits up to ₹5 lakh and 1% above that.
- The interest is taxable. Every figure here is before tax.

Post office RDs run for five years and start at ₹100 a month. Banks offer other lengths, so any tenure from 1 to 360 months can be entered. If your tenure is not a whole number of quarters, the odd months are compounded in proportion. A bank may treat those months slightly differently and end a few rupees away.`,
	features: [
		"Maturity amount with quarterly compounding, as banks and the post office calculate it",
		"Deposit needed mode for a fixed target",
		"Total deposited and interest shown separately",
		"Value at the end of every year of the tenure",
		"Tenures from 1 to 360 months and rates from 0% to 20%",
	],
	howToUse: {
		name: "How to calculate RD maturity",
		steps: [
			{ name: "Choose a tab", text: "Use Maturity amount if you know the instalment, or Deposit needed if you know the total you want." },
			{ name: "Enter the amount", text: "Type the Monthly deposit, or the amount you want at the end." },
			{ name: "Set rate and tenure", text: "Use the rate printed on your receipt or the bank's current card rate, and give the tenure in months." },
			{ name: "Follow the growth", text: "Read Growth year by year to see the balance at each anniversary." },
		],
	},
	faqs: [
		{ question: "What is ₹1,000 a month in a post office RD for 5 years?", answer: "₹71,366 at 6.7%, from ₹60,000 of deposits." },
		{ question: "Is RD interest compounded monthly or quarterly?", answer: "Quarterly, both at the post office and at most Indian banks. That is what this calculator uses." },
		{ question: "Is a fixed deposit better than an RD?", answer: "If you already have the full amount, an FD earns more because all of it works from day one. An RD suits money that comes in monthly." },
		{ question: "Do senior citizens get a higher RD rate?", answer: "Many banks add a little for senior citizens, while the post office pays everyone the same. Enter whichever rate applies to you." },
		{ question: "Why is my bank's maturity figure a few rupees different?", answer: "The bank may round interest along the way, or treat a tenure with odd months differently. A larger gap usually means the rate or tenure does not match." },
	],
	seoDescription: "RD maturity amount with quarterly compounding, as banks and the post office work it out, plus the monthly deposit needed for a target. Before tax.",
};
