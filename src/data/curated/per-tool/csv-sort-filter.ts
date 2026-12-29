import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Sort a CSV file by any column and keep only the rows that meet a condition, then download the shorter, ordered table. The column is read as numbers, dates or text first, so that -20 comes before -5 and 300 before 1,200.

## Numbers, dates or words

Sorting goes wrong when values are compared letter by letter. A plain text sort of the sample column gives an order such as -20, -5, 0.25, 1,200, 300, because it sees a 1 before a 3. This page looks at all values of the column and then says how it read them, for example "sorted by change as numbers".

- Numbers may carry a currency sign, a percent sign, thousands separators or brackets for negatives: (500) is minus 500.
- With semicolon files, 1,5 is taken as one and a half.
- Dates can be written 2026-03-04, 04/03/2026, 4 Mar 2026 or March 4, 2026, with or without a time.
- Everything else is text. Item 9 comes before Item 10, and É sorts next to E.

A date like 04/03/2026 is ambiguous. If any value in the column has a number above 12 in one of the two places, that settles it. If not, your browser's language decides. Check the result line and set Read the column as yourself if the guess is wrong.

## Filtering

Pick a column, a condition and a value. Text conditions ignore capitals. "Is more than / after" and "is less than / before" follow the type of the column: on dates, 2025-12-31 finds everything from 2026 on, and on numbers 1200 also equals 1,200. An empty value field keeps all rows. In the sample, item contains "bolt" leaves three of six rows.

## Empty and odd cells

Blank cells go to the bottom in both directions, so they never hide the top of the list. Cells that do not fit the type, like N/A among prices, are placed just above the blanks and counted. Rows with equal values stay in file order. That lets you sort by a second column: sort by date first, download, then sort that file by name.

One sort column and one condition can be active at a time. To combine two conditions, filter once, download the result and filter it again.`,
	features: [
		"Detects numbers, decimal commas, dates and text, and tells you what it chose",
		"Understands thousands separators, currency signs, percent and bracketed negatives",
		"Nine filter conditions, including more than, less than, starts with and is empty",
		"Puts blank cells last in both sort directions",
		"Compares long ID numbers digit by digit, so none are rounded",
		"Exports with the separator the file came with",
	],
	howToUse: {
		name: "How to sort and filter a CSV file",
		steps: [
			{ name: "Add your data", text: "Choose a CSV or TSV file, or replace the sample in the text field." },
			{ name: "Set the filter", text: "Pick a column in Keep rows where, then a Condition and a Value. Leave Value empty to keep everything." },
			{ name: "Set the order", text: "Choose Sort by and Order. If the result line names the wrong type, change Read the column as." },
			{ name: "Take the result", text: "Look at the first rows, then use Download CSV or Copy." },
		],
	},
	faqs: [
		{ question: "How do I sort a CSV by date?", answer: "Choose the date column in Sort by. If day and month are swapped in the result, set Read the column as to the other date order." },
		{ question: "Why does Excel sort 10 before 9?", answer: "The cells are stored as text, so they are compared character by character. Here a column that holds only numbers is compared by value." },
		{ question: "Does the heading row stay at the top?", answer: "Yes, as long as First row holds the column names is on. Turn it off for files that start directly with data." },
		{ question: "Can I filter without sorting?", answer: "Set Sort by to Keep the file order. The matching rows are then exported in their original sequence." },
		{ question: "Are the values changed in any way?", answer: "No. Numbers and dates are only interpreted for comparing. The exported cells are the characters from your file, including leading zeros." },
	],
	seoDescription: "Sort a CSV by numbers, dates or text and keep only the rows you need. Handles 1,200, decimal commas and day-first dates, and keeps leading zeros.",
};
