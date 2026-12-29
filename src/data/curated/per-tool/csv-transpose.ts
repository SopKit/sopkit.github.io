import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Swap the rows and columns of a CSV. The first row becomes the first column, and what stood side by side now stands one below the other.

## Example

id,name,quantity
1,Ada,12
2,Lin,8
3,Mo,21

turns into

id,1,2,3
name,Ada,Lin,Mo
quantity,12,8,21

## When it helps

- A report has one column for each month, and your chart program wants one row for each month
- A form was exported with the questions in the header, 60 columns wide. Turned, it can be read from top to bottom
- Two tables should be compared, and one of them lies on its side
- A table with three rows and forty columns does not fit on a page

If the months should end up in one column with their amounts in another, transposing is not enough. For that, use the unpivot tool, which makes one row from each cell.

## What to keep in mind

Rows with different lengths are filled with empty cells, so the result is a complete rectangle. After turning, a column holds all kinds of values: a name, a number, a date. Sorting and adding up no longer work as before. Turn a table for reading and keep the original for calculating.

Spreadsheets have a limit as well. Excel takes 16,384 columns, so a table with more rows than that cannot be opened after it was turned.

Doing it twice gives the original table back.`,
	features: [
		"Swaps rows and columns in one step",
		"Fills short rows with empty cells",
		"Keeps every cell as text, zeros included",
		"Finds the separator by itself",
		"Works on files and pasted cells",
	],
	howToUse: {
		name: "How to transpose a CSV",
		steps: [
			{ name: "Add the table", text: "Open the CSV or paste it." },
			{ name: "Run it", text: "Press Run CSV Transpose." },
			{ name: "Look at the first column", text: "It should now hold your old headings." },
			{ name: "Save", text: "Download transposed.csv." },
		],
	},
	faqs: [
		{ question: "How do I transpose in Excel?", answer: "Copy the range, right-click the target, Paste Special, Transpose. Or use the function TRANSPOSE." },
		{ question: "Is anything lost?", answer: "No. Only formatting, which a CSV does not have." },
		{ question: "Can I transpose only some columns?", answer: "Remove the others first." },
		{ question: "Is this the same as a pivot table?", answer: "No. A pivot table groups and adds up. Here every cell only changes its place." },
	],
	seoDescription: "Transpose a CSV: rows become columns and columns become rows. Short rows are filled, zeros are kept and the separator is detected.",
};
