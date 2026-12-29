import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Tidy a CSV in one run: trim cells, drop empty rows, columns and repeated rows, write dates in one form and take currency signs out of number columns. A report says what was changed.

## Example

Four rows with orders, one of them entered twice and one empty, become two. " Ada Lovelace " loses its spaces. The order number 0017 is left as it is, since it is a code. The report reads "4 rows in, 2 rows out" and counts each kind of change.

## The options that need a decision

Dates. 05/01/2026 is 5 January in India and Europe and 1 May in the United States. Tell the tool which order the file uses, and it writes 2026-01-05, which every database sorts correctly. If one date in a column does not fit the order you chose, the whole column stays as it was and the report says so. Half-converted columns are worse than none.

Currency signs and thousands separators. ₹12,34,567.50 becomes 1234567.5 and (300), the way accountants write a loss, becomes -300. Percent columns and codes are left alone.

Column names in snake_case. Order Date becomes order_date, which saves you quotation marks in SQL and Python.

## What it does not do

It does not correct spelling. Oslo and oslo remain two cities, and N/A stays N/A. Two rows count as repeated only if all of their cells are equal after trimming. For rows that share only an email address or an ID, use the tool that removes duplicates by column.

Keep the original. A removed row cannot be brought back from the cleaned file.`,
	features: [
		"Trims cells and removes empty rows and columns",
		"Removes rows that are fully equal",
		"Dates to YYYY-MM-DD after you state their order",
		"Plain numbers from amounts with currency signs",
		"Counts every change in a report",
	],
	howToUse: {
		name: "How to clean a CSV file",
		steps: [
			{ name: "Open the file", text: "Or paste the table with its header row." },
			{ name: "Set the date order", text: "Choose Day first or Month first if the file has dates." },
			{ name: "Switch on what you need", text: "The first three options are on already." },
			{ name: "Run and read the report", text: "Check What changed before you download cleaned.csv." },
		],
	},
	faqs: [
		{ question: "Why were my dates not changed?", answer: "One or more cells do not fit the chosen order. The report names the column." },
		{ question: "Are zeros in front of numbers kept?", answer: "Yes, a column with 0017 is treated as codes." },
		{ question: "Which separator is used in the result?", answer: "The same as in your file." },
		{ question: "Can it fill in missing values?", answer: "No. There is a separate tool that lists missing cells." },
	],
	seoDescription: "Clean a CSV file: trim cells, remove empty and repeated rows, write dates as YYYY-MM-DD and strip currency signs, with a report of every change.",
};
