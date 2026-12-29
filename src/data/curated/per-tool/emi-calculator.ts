import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A loan of ₹10,00,000 at 9% over 20 years has an EMI of ₹8,997.26, and you repay ₹21,59,342 in all, of which ₹11,59,342 is interest. Those are the numbers that load with the page. Change the loan amount, rate or tenure and the EMI, the interest and the yearly table follow.

## Where the EMI comes from

EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1)

P is the loan, r is the yearly rate divided by 12, and n is the number of months. For the example r is 0.75% and n is 240. At a rate of 0% the formula breaks down, so the calculator simply divides the loan by the months.

## Why the loan hardly shrinks at first

In month one, 0.75% of ₹10,00,000 is ₹7,500. That much of your ₹8,997 is interest, and only ₹1,497 reduces the loan. After a full year you have paid ₹1,07,967 and still owe ₹9,81,273. In the last year it is the other way round: ₹1,02,883 goes to the loan and ₹5,084 to interest. The table under the result shows this split for every year.

## What a shorter tenure saves

Cut the same loan from 20 years to 15 and the EMI rises by ₹1,145, to ₹10,142.67. Total interest drops to ₹8,25,680, a saving of ₹3,33,662. A lower rate helps too, but less than people expect: at 8.5% for 20 years the EMI is ₹8,678.23 and the interest ₹10,82,776.

A long tenure makes a loan look affordable. Compare the Total interest line as well as the EMI before you choose one.

## Flat rates are a different thing

Some car and personal loans are sold at a flat rate, where interest is charged on the full amount for the whole period. ₹5,00,000 at 7% flat for 5 years costs ₹1,75,000 in interest, with an EMI of ₹11,250. On a reducing balance the same EMI corresponds to about 12.5% a year. Ask for the reducing-balance rate and type that one.

## Why your bank's figure can differ

- Lenders round the EMI up to a whole rupee and make the last instalment smaller.
- If the loan is paid out mid-month, the days before the first EMI are charged separately.
- Processing fees, GST on fees and loan insurance are not part of the EMI formula.
- On a floating rate, a change moves the EMI, the tenure or both. Enter the balance and the months left to see where you stand after it.

There is no field for prepayments. To see the effect of one, subtract it from the balance in the table and enter the smaller loan with the months that remain.`,
	features: [
		"EMI to the paisa for home, car, personal and education loans",
		"Total interest and total repaid next to the EMI",
		"Principal, interest and balance for each year of the loan",
		"Tenure in years or months, up to 40 years",
		"Reads 25 lakh, 1.2 crore or 25,00,000 as you type it",
		"Seven years or 84 months, zero interest and part years all work",
	],
	howToUse: {
		name: "How to calculate a loan EMI",
		steps: [
			{ name: "Enter the Loan amount", text: "Type what you borrow, without the down payment." },
			{ name: "Enter the Interest rate", text: "Use the yearly reducing-balance rate from the lender's offer." },
			{ name: "Set the Tenure", text: "Choose Years or Months under Tenure in, then type the number." },
			{ name: "Read the result", text: "Monthly EMI comes first, then Total interest and Total you repay. Scroll down for the yearly split." },
		],
	},
	faqs: [
		{ question: "What is the EMI on ₹25 lakh for 20 years?", answer: "At 8.5% a year it is ₹21,695.58 a month, and the interest adds up to ₹27,06,939. Each lender's rate gives a different figure, so type the one you were offered." },
		{ question: "What is the EMI on a ₹5 lakh personal loan?", answer: "Over 5 years at 11% it is ₹10,871.21 a month, with ₹1,52,273 of interest in total." },
		{ question: "Is it better to reduce the EMI or the tenure after a prepayment?", answer: "Reducing the tenure saves more interest, because the loan is gone sooner. Reducing the EMI leaves more money in your account each month." },
		{ question: "Does the EMI change during the loan?", answer: "On a fixed rate it stays the same until the end. On a floating rate it can change whenever the lender's benchmark does." },
		{ question: "Can I use it for a loan in dollars or pounds?", answer: "Yes. Pick the currency at the bottom of the form. A normal monthly mortgage or car loan uses the same formula." },
	],
	seoDescription: "Work out the EMI on a home, car or personal loan, with total interest and the balance left after each year. Example: ₹10 lakh at 9% for 20 years is ₹8,997.",
};
