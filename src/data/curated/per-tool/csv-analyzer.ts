import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Look at a CSV before you work with it. For each column the tool tells you the kind of data, how many cells are empty, how many values differ, and the range, mean and median of numbers.

## Reading the result

In the sample, the column order holds 0017 to 0020 and is reported as "codes, not numbers", because of the zeros in front. Its mean would be nonsense. The column city has one empty cell. In amount, the mean is 598.94 and the median 107.88. A gap like that means a few very large values pull the mean up, and in fact 2100 is listed as a possible outlier.

Things worth a second look:

- Kind: text in a column that should hold numbers. A single 12 kg among them is enough
- Filled, but not a number: entries such as n/a, which are left out of the mean
- Different values equal to the number of rows, which marks a column that can serve as a key
- Only one different value, so the column says nothing
- A date range that starts in 1900 or ends in the future
- Empty cells in a column every row should fill

## How outliers are found

The tool takes the quarter marks, the values below which a quarter and three quarters of the numbers lie. Anything further away than 1.5 times the distance between them is listed. This rule comes from the box plot. It points at values to check and does not prove that they are wrong. A large order is an outlier and still a real order.

The standard deviation is the one for a sample, with n - 1, as STDEV.S in Excel gives it. All results can be saved as a small CSV with one line per column.`,
	features: [
		"Detects numbers, dates, codes and text",
		"Counts empty and different values",
		"Mean, median, quarter marks and standard deviation",
		"Lists possible outliers",
		"Saves the summary as CSV",
	],
	howToUse: {
		name: "How to analyse a CSV",
		steps: [
			{ name: "Open the file", text: "Or paste the rows, header first." },
			{ name: "State the date order", text: "Keep the option on if 01/02/2026 means 1 February." },
			{ name: "Run it", text: "Press Run CSV Analyzer." },
			{ name: "Go through the columns", text: "Compare each kind with what you expect." },
		],
	},
	faqs: [
		{ question: "Why is my ID column not a number?", answer: "It has zeros in front or more than 15 digits, so it is treated as a code." },
		{ question: "Does it read decimal commas?", answer: "Yes, as in 1,50 in a file with semicolons." },
		{ question: "What is the difference between mean and median?", answer: "The mean is the sum divided by the count. The median is the value in the middle, and single large values do not move it." },
		{ question: "Can it draw the data?", answer: "Use the CSV chart maker for that." },
	],
	seoDescription: "Analyse a CSV column by column: type, empty cells, different values, mean, median, standard deviation, date range and possible outliers.",
};
