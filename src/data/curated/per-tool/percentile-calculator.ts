import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Find a percentile of a list of numbers, for example the P95 of response times, or see which share of the list lies below a value of yours.

## What a percentile says

The 90th percentile is the value below which about 90 percent of the numbers lie. If the P95 of a page is 1.8 seconds, 95 of 100 visits were faster. The mean hides the slow ones, which is why teams that run websites look at P95 and P99.

## Three methods, three answers

For 4, 8, 15, 16, 23, 42 and the 90th percentile:

- Inclusive, as PERCENTILE.INC in Excel: 32.5. It draws a line between two neighbouring values. NumPy and Google Sheets do the same
- Exclusive, as PERCENTILE.EXC: not defined for so few values, since it leaves room for values beyond the list
- Nearest rank: 42. It always gives a value that is in the list, and many monitoring programs use something close to it

With hundreds of values, the three hardly differ. In a report, name the method, so that others get the same number.

## Percentile rank

Enter a value in the last field to ask the other way round. For 15, the rank is 41.67: two of six values are below it, and half of the equal one is added. That is the usual definition for test scores. A rank of 80 does not mean that 80 percent of the questions were right. It means the result was better than that of about 80 percent of the others.

Small lists give shaky values. A P99 needs well over a hundred numbers to mean anything.`,
	features: [
		"Any percentile from 0 to 100",
		"Three methods, named as in Excel",
		"Rank of a value in the list",
		"Quartiles and common percentiles at once",
		"Says when a percentile is not defined",
	],
	howToUse: {
		name: "How to calculate a percentile",
		steps: [
			{ name: "Paste the numbers", text: "Separated by spaces, commas or lines." },
			{ name: "Set the percentile", text: "For example 95." },
			{ name: "Choose the method", text: "Inclusive matches Excel's PERCENTILE and NumPy." },
			{ name: "Press Calculate", text: "Read the result, and the table of common percentiles below it." },
		],
	},
	faqs: [
		{ question: "What is the 50th percentile?", answer: "The median." },
		{ question: "Which method does Excel's PERCENTILE use?", answer: "The inclusive one." },
		{ question: "Is a percentile the same as a percentage?", answer: "No. A percentile is a place in a sorted list." },
		{ question: "How is a P95 of several servers combined?", answer: "Not by averaging the values. Put all measurements into one list and calculate again." },
	],
	seoDescription: "Calculate percentiles such as P90, P95 or P99 with three methods, inclusive, exclusive or nearest rank, and the percentile rank of a value.",
};
