import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Subtract the old value from the new one, divide by the old value and multiply by 100. From 80 to 60 that is (60 − 80) ÷ 80 × 100 = −25%, a decrease of a quarter. Enter the two values and the calculator gives the percentage with its sign, the plain difference, the multiplier and the change needed to get back.

## Why the way back is a different number

A price that goes up 25%, from 100 to 125, needs to fall only 20% to return to 100. The 25 is the same in both directions, but the second time it is measured against 125.

The gap grows with the size of the change. An investment that loses 50% has to gain 100% to recover. This is also why adding percentages goes wrong: plus 10% followed by minus 10% leaves you at 99, not 100. To chain changes, multiply the multipliers, here 1.1 × 0.9 = 0.99.

## Percent or percentage points

When the values are themselves percentages, be careful with words. An interest rate that moves from 4% to 5% has risen by one percentage point. The rate itself has grown by 25%. Enter 4 and 5 to get the second figure, and use the Difference line for the first.

## Starting values that need thought

- From 0, no percentage exists, because the formula would divide by zero. A shop that sold 0 units last month and 30 this month grew by 30 units, and that is all that can be said. The calculator explains this instead of printing an error code.
- From a negative number, the difference is divided by the size of the start. A result that improves from −50 to 25 is shown as +150%. Many reports avoid this case and write "n/a" or the plain amounts, because the figure is easy to misread.
- To 0, the change is always −100%, whatever the start was.

Put the earlier value first. Swapping the two is the most frequent error, and it is easy to spot: an increase shows up as a decrease with a smaller number.

Results are rounded to four decimals. Commas in thousands, as in 1,250, are accepted.`,
	features: [
		"Percentage change with a plus or minus sign and the word increase or decrease",
		"Difference and multiplier next to the percentage",
		"Shows the percentage needed to return to the starting value",
		"Working written out with your numbers",
		"Accepts decimals, fractions and thousands commas",
		"Explains changes from zero and from negative values",
	],
	howToUse: {
		name: "How to work out a percentage change",
		steps: [
			{ name: "Enter the Starting value", text: "The earlier or original figure, such as last year's price." },
			{ name: "Enter the Ending value", text: "The later or new figure." },
			{ name: "Press Calculate change", text: "The first line is the percentage. The lines below give the difference, the working and the way back." },
		],
	},
	faqs: [
		{ question: "How do I calculate a percentage increase?", answer: "Take the increase, divide it by the original value and multiply by 100. From 40 to 50 the increase is 10, and 10 ÷ 40 × 100 = 25%." },
		{ question: "Can something decrease by more than 100%?", answer: "Not if it cannot go below zero, like a price or a count. A profit that turns into a loss can, for example from 50 to −25, which is −150%." },
		{ question: "Is percentage change the same as percentage difference?", answer: "No. Change has a clear before and after and divides by the before. Difference compares two values of equal standing, with no before and after, and divides by their average." },
		{ question: "A price doubled. What percentage is that?", answer: "An increase of 100%. Three times the price is an increase of 200%." },
		{ question: "What is the Excel formula?", answer: "=(B2-A2)/A2 with the old value in A2 and the new one in B2, formatted as a percentage." },
	],
	seoDescription: "Work out the percentage increase or decrease between two values, with the formula filled in and the percentage needed to get back to where you started.",
};
