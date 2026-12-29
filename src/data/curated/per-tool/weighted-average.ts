import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A weighted average multiplies every value by its weight, adds the results and divides by the sum of the weights. Enter value and weight pairs in rows, or paste two columns from a spreadsheet, and you get the average with the sum written out.

## The rows on the page

Three scores of 85, 90 and 92 count 20, 30 and 50. The products are 1,700, 2,700 and 4,600, which add up to 9,000. Divided by 100 that is 90. The plain average of the three scores is 89, so the heavy last score pulls the result up by one.

Written as a formula: (85 × 20 + 90 × 30 + 92 × 50) ÷ (20 + 30 + 50).

## Weights do not have to be percentages

A weight says how often or how strongly a value counts. It can be a number of credits, shares, litres, hours or customers. Only the proportions matter: 2, 3 and 5 give the same answer as 20, 30 and 50, because the sum of the weights is divided out again.

Some places where a plain average misleads:

- Average purchase price. 10 shares at 200 and 30 at 240 cost 230 each on average, not 220.
- Unit price over several deliveries, weighted by quantity.
- Survey results from groups of different size, weighted by the number of people.
- Average speed, weighted by the time spent at each speed and not by the distance.

The last one trips many people up. One hour at 40 km/h and three hours at 80 km/h is an average of 70.

## What the page checks

A weight of zero is allowed and simply removes the value from the result. A negative weight is refused, since it has no sensible meaning in an average. A row with only one of its two boxes filled is pointed out by number and not skipped silently.

Write numbers without thousands separators. In a pasted list a comma, a space, a semicolon or a tab separates the value from its weight, so 1,250 would be read as two numbers. A percent sign after a number is ignored.

If your weights are meant to be percentages, look at Sum of weights in the result. When it says 95 or 110 instead of 100, a row is missing or was entered twice. The average is still correct for the rows you gave.`,
	features: [
		"Takes any kind of weight, whether or not it adds up to 100",
		"Reads two columns pasted from a spreadsheet",
		"Writes out the products and the division behind the answer",
		"Puts the unweighted average next to it, so you see what the weights change",
		"Tells you which row or line has a number missing",
	],
	howToUse: {
		name: "How to calculate a weighted average",
		steps: [
			{ name: "Choose the way in", text: "Stay on Type in rows, or open Paste a list for longer data." },
			{ name: "Enter pairs", text: "Every Value needs its Weight. Add row gives you more lines." },
			{ name: "Check the total", text: "Compare Sum of weights with what you expect." },
			{ name: "Copy", text: "Copy result takes the average together with its working." },
		],
	},
	faqs: [
		{ question: "Do weights have to add up to 100 or to 1?", answer: "No. The sum is divided by whatever the weights add up to." },
		{ question: "What if all weights are equal?", answer: "Then the result is the ordinary average, and the page shows the same number twice." },
		{ question: "Can values be negative?", answer: "Yes. Returns, temperatures or differences below zero work. Only weights must be zero or more." },
		{ question: "How do I do this in Excel or Google Sheets?", answer: "With values in A1 to A3 and weights in B1 to B3, use =SUMPRODUCT(A1:A3,B1:B3)/SUM(B1:B3)." },
		{ question: "Is there a version for school grades?", answer: "Yes, the grade calculator on this site reads letters and fractions and copes with work that is not graded yet." },
	],
	seoDescription: "Get the weighted average of any values and weights, typed in rows or pasted from a sheet. Shows the working, the sum of weights and the plain average.",
};
