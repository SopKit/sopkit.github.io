import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Four different sums are called "a percentage", and each has its own tab here. 18% of 2,500 is 450. 412 out of 500 is 82.4%. Going from 40,000 to 46,000 is a 15% increase. And 850 with 15% taken off is 722.5. Pick the tab that matches your question, type two numbers, and the answer appears with its working.

## Which tab do I need?

- X% of a number: a tip, a commission, a discount in money. Multiply and divide by 100.
- What percent?: marks in an exam, a share of a budget, the part of a job that is done. Divide the part by the whole and multiply by 100.
- Increase or decrease: a price, a salary or a visitor count at two points in time. Divide the difference by the older number.
- Add or take off %: a new price after a rise or a sale, and also the price before one.

## Undoing a percentage

The last tab answers a question that catches many people. A jacket costs 850 after 15% off. What was the full price? Adding 15% back to 850 gives 977.5, which is wrong. The sale price is 85% of the old one, so the old one is 850 ÷ 0.85 = 1,000. The row "850 is after 15% off: before" gives this directly.

The row above it does the same for a rise. If 850 is what a bill came to after 15% was added, the bill was 739.13 before.

## A trick for doing it in your head

x% of y is always equal to y% of x. 4% of 75 looks awkward, but 75% of 4 is 3, and so is the first one. For the rest, start from 10%, which only moves the decimal point: 15% of 80 is 8 plus half of 8, so 12.

## Points and per cent

If a pass rate goes from 40% to 50%, it rose by 10 percentage points, and by 25 per cent. Both are correct statements about different things. Type 40 and 50 in the third tab for the second one. News reports mix them up often, and the larger number is usually the one in the headline.

## Limits

Answers are rounded to four decimals. The whole cannot be zero in the second tab, and the old value cannot be zero in the third, since nothing can be measured against nothing. Negative numbers are accepted where they make sense, for a loss or a temperature. Commas are ignored, so 1,00,000 and 100,000 are the same number.`,
	features: [
		"Finds a percentage of a number",
		"Finds what percentage one number is of another",
		"Percentage increase or decrease, with the way back",
		"Original price before a discount or before a surcharge",
		"Shows the sum behind the first two answers",
		"Keeps your numbers in each tab when you switch",
	],
	howToUse: {
		name: "How to calculate a percentage",
		steps: [
			{ name: "Choose a tab", text: "The tabs are X% of a number, What percent?, Increase or decrease, and Add or take off %." },
			{ name: "Type the two numbers", text: "The boxes are named for each question, such as Part and Whole, or Old value and New value." },
			{ name: "Read the result", text: "It updates while you type. Copy result puts the question and the answer on your clipboard." },
		],
	},
	faqs: [
		{ question: "How do I work out a percentage of my marks?", answer: "Divide the marks you got by the maximum and multiply by 100. 412 out of 500 is 82.4%." },
		{ question: "What is 20% off 1,500?", answer: "20% of 1,500 is 300, so you pay 1,200. In the last tab enter 1,500 and 20 and read the second figure." },
		{ question: "How do I find the price before a discount?", answer: "Divide the sale price by 1 minus the discount. After 25% off, 600 was 600 ÷ 0.75 = 800." },
		{ question: "If something goes up 15% and then down 15%, is it back at the start?", answer: "No, it ends 2.25% lower. The fall is taken from the larger number." },
		{ question: "Can a percentage be more than 100?", answer: "Yes. 150 is 300% of 50. A share of one whole cannot pass 100%, but a comparison or an increase can." },
	],
	seoDescription: "Four percentage sums in one place: X% of a number, what percent one number is of another, increase or decrease, and the price before or after a discount.",
};
