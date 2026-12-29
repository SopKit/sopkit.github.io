import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Get the usual figures for a list of numbers in one step: mean, median, mode, range, quartiles, standard deviation and values that lie far outside.

## Example

For 4, 8, 15, 16, 23, 42 the mean is 18 and the median 15.5. The sample standard deviation is 13.49, the one for a population 12.32. 42 is listed as an outlier, because it lies above 38.5.

## Mean or median?

If they are close, either will do. If they are far apart, a few large values pull the mean. Rents and incomes are the usual case, and there the median describes a normal person better.

## Two standard deviations

Take the one with n - 1 if your numbers are a sample, such as 50 customers out of 5,000. That is the common case, and STDEV.S in Excel does the same. Take the one with n if you have all of them, such as the marks of one class.

## Quartiles

Books and programs know several ways to compute them. This page uses the one of QUARTILE.INC in Excel, which is also the standard in R and NumPy. The method taught at many schools takes the median of each half and can give other values: for this list 8 and 23 in place of 9.75 and 21.25. If your homework differs, that is the reason.

Outliers are values more than 1.5 times the distance between the quartiles away from them. Such a value deserves a look. Whether it goes is your decision.

Numbers are separated by spaces, commas or lines. Leave out thousands separators: 1,200 is read as 1 and 200.`,
	features: [
		"Mean, median, mode, sum and range",
		"Both standard deviations",
		"Quartiles and distance between them",
		"Outliers with the limits",
		"Sorted list",
	],
	howToUse: {
		name: "How to calculate statistics",
		steps: [
			{ name: "Enter the numbers", text: "Paste a column from a spreadsheet or type them." },
			{ name: "Press Calculate", text: "All figures appear at once." },
			{ name: "Check Count", text: "It must equal the number of your values." },
			{ name: "Choose the deviation", text: "Sample in most cases, population if you have every value." },
		],
	},
	faqs: [
		{ question: "Can there be two modes?", answer: "Yes. All values that occur most often are listed." },
		{ question: "How do I enter decimals?", answer: "With a point: 2.5. A comma separates two numbers." },
		{ question: "What does \"needs two numbers\" mean?", answer: "The spread of a sample cannot be computed from a single value." },
		{ question: "Can I use units or currency signs?", answer: "No. The tool names the entry it cannot read." },
	],
	seoDescription: "Calculate mean, median, mode, quartiles, range, both standard deviations and outliers for a list of numbers, with the limits used.",
};
