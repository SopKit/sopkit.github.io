import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Check a CSV for the faults that stop an import: rows with too many or too few cells, column names that are used twice or missing, quotation marks that never close. Every problem comes with its row number.

## A file with three problems

id,name,name
1,Ada,Lovelace
2,Lin
3,Mo,Farah,extra

The result: columns 2 and 3 are both called "name", row 3 has two cells instead of three, and row 4 has four. Row numbers count the header as row 1, as Excel does, so you can go straight to the place.

## What usually lies behind it

- Too many cells: a comma inside a text or an amount, without quotation marks around it. 1,250 is read as two cells
- Too few cells: a line break inside a cell, which cuts the row in two, or an export that stopped early
- A quotation mark that never closes: somebody typed 5" for five inches. In CSV it has to be "5"""
- A repeated name: most databases and pandas refuse it or rename the second column

## What is not checked

Whether the content makes sense. An order from 31 February or an email address without @ passes, because CSV has no types. The analyser shows the kind and range of each column, which brings such cells to light.

The separator and the character set are found on their own, and the result names both. If it says "1 column" for a file with many, the separator is an unusual one.`,
	features: [
		"Finds rows with the wrong number of cells",
		"Finds repeated and empty column names",
		"Finds quotation marks that do not close",
		"Gives the row number of each problem",
		"Names the separator and the character set",
	],
	howToUse: {
		name: "How to validate a CSV file",
		steps: [
			{ name: "Open the file", text: "Or paste the rows, the header included." },
			{ name: "Run it", text: "Press Run CSV Validator." },
			{ name: "Go to the rows", text: "Correct the first problem first, since one open quotation mark can cause many others." },
			{ name: "Check again", text: "Repeat until it says No problems found." },
		],
	},
	faqs: [
		{ question: "Is there an official standard for CSV?", answer: "RFC 4180 describes the common form. Many programs differ from it a little." },
		{ question: "Must every row have the same number of cells?", answer: "Yes, according to the RFC. Most imports insist on it." },
		{ question: "Is a semicolon a mistake?", answer: "No. It is normal where the comma is the decimal sign." },
		{ question: "Can it repair the file?", answer: "No. It shows the places. The cleaner removes empty and repeated rows, and the formatter writes the quotation marks again." },
	],
	seoDescription: "Validate a CSV file: rows with missing or extra cells, repeated column names and open quotation marks, each with its row number.",
};
