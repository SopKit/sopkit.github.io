import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Group a long CSV and add up its numbers, as a pivot table in Excel does. Choose the column for the rows, the column whose values become new columns, and the numbers to add.

## Example

team,quarter,amount
Design,Q1,12
Design,Q1,8
Design,Q2,6
Engineering,Q1,14

With team, quarter, amount and Sum, the result is

team,Q1,Q2
Design,20,6
Engineering,14,0

## The five ways to combine

- Sum adds the numbers. A combination without any row gives 0
- Count says how many rows there are and needs no number column
- Average, Smallest and Largest leave the cell empty if there is nothing to work with, because an average of nothing is not 0

## Take care with

Spelling. "Design" and "design " become two rows. Clean the file first, and the groups will be right.

Dates. With a date in New columns from, every day gets its own column. Make a column with the month first, for example by splitting 2026-01-05 at the hyphen.

Averages of averages. If each row is already an average, the average of those rows is only right if they stand for equally many cases. Ask for the sums and the counts and divide those instead.

The opposite step, from a wide table back to a long one, is made by the unpivot tool. The single rows cannot be brought back, though: 20 does not tell you that it was once 12 and 8.`,
	features: [
		"Sum, count, average, smallest and largest",
		"New columns from the values of any column",
		"Tells an empty group from a zero",
		"Reads amounts with separators",
		"Result as CSV for a spreadsheet",
	],
	howToUse: {
		name: "How to pivot a CSV",
		steps: [
			{ name: "Load the rows", text: "Open a CSV or paste them with their header." },
			{ name: "Name the three columns", text: "Rows, new columns and numbers, spelled as in the header." },
			{ name: "Choose the calculation", text: "Set Aggregation, for example to Average." },
			{ name: "Run it", text: "Press Run CSV Pivot and save pivot.csv." },
		],
	},
	faqs: [
		{ question: "Can I group by two columns?", answer: "Not directly. Join the two with the merge tool first and group by the result." },
		{ question: "Is there a total at the end?", answer: "No. Add it in your spreadsheet." },
		{ question: "In which order are the new columns?", answer: "As their values first appear in the file." },
		{ question: "What if a cell in the number column is empty?", answer: "It is left out and does not count as 0 in an average." },
	],
	seoDescription: "Pivot a CSV in the browser: group rows, spread one column into several and get the sum, count, average, smallest or largest value.",
};
