import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Find missing values in a CSV: this page counts the empty cells in every column, shows them as a percentage and lists the rows that have gaps. It also counts stand-ins such as N/A, NULL or a lone hyphen, which a plain search for blanks overlooks.

## Reading the report

The sample is a contact list with five people. Its phone column shows two empty cells, one stand-in and 60.0% missing. The e-mail column is 40.0% missing. In total 8 of 25 cells hold nothing useful, and only one row of five is complete.

One value is deliberately tricky. Dev Shah's age is 0, and that is counted as filled. Zero is an answer; whether it is a sensible one is a different question.

## Blank is not always blank

- A cell with only spaces counts as empty.
- Words in Also count as missing are matched against the whole cell, in any capitals. NA matches na but not Nancy, and a hyphen matches - but not -5.
- Take out words that are real values in your data. NA can mean Namibia in a country column, and None may be a valid answer in a survey.
- Add the codes your source uses, for example 9999 or unknown.
- A row that is too short lacks its last cells, so those are counted as empty. Completely blank lines between rows are skipped and mentioned.

## What to do with the gaps

Start with the column that is worst. If it is nearly all empty and nobody uses it, delete the column and many rows become complete at once. If a gap can be filled from another system, Rows with gaps gives you the list to work through, with the row number from your file in front.

If you drop incomplete rows instead, download Complete rows. Look at the count first. Five columns that are each 10% empty can cost far more than 10% of the rows, because the gaps rarely fall in the same place. The rows you lose may also differ from the rest: people who leave a phone number out are not a random sample.

The page does not fill in averages or guesses. It shows where data is missing and leaves the file as it is.`,
	features: [
		"Counts empty cells and stand-in words separately for each column",
		"Shows the missing share per column and for the whole table",
		"Lets you edit which words count as missing",
		"Lists incomplete rows with their row numbers",
		"Exports the report, the incomplete rows or only the complete ones",
		"Treats zero and false as real values",
	],
	howToUse: {
		name: "How to check a CSV for missing data",
		steps: [
			{ name: "Load the file", text: "Drop it under Table to check. Confirm that the number of columns below is right, because a wrong separator hides gaps." },
			{ name: "Set the stand-ins", text: "Edit Also count as missing so that it fits your data, or clear it to count blank cells only." },
			{ name: "Read By column", text: "Compare the Missing percentages to see where the problem lies." },
			{ name: "Export", text: "Open Rows with gaps or Complete rows and press Download CSV." },
		],
	},
	faqs: [
		{ question: "How do I find empty cells in a large CSV?", answer: "Open it here and read the Empty column of the report. Files up to 150 MB can be loaded, and 100,000 rows with six columns took about two seconds in our test." },
		{ question: "Does it count N/A as missing?", answer: "Yes, along with NA, NULL, None and a single hyphen. The list can be changed, and these are shown apart from cells that are truly empty." },
		{ question: "How is the percentage worked out?", answer: "Empty cells plus stand-ins, divided by the number of data rows. The heading row is not counted." },
		{ question: "Can I remove all rows with missing values?", answer: "Open Complete rows and download it. Rows with a gap in any column are left out, so delete unimportant columns first." },
		{ question: "Why does a column I know is full show gaps?", answer: "Some rows probably have fewer cells than the heading. The line under the input lists uneven rows, which are often caused by an unquoted comma." },
	],
	seoDescription: "Find missing values in a CSV. Count empty cells and stand-ins like N/A per column, see percentages, and export the incomplete or the complete rows.",
};
