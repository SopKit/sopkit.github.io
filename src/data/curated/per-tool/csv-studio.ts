import type { ManualToolContent } from "../../tool-manual-content";

// Checked against src/lib/csv/studio.ts and CsvStudioWorkspace.tsx. The figures in the example come from the sample table.
export const content: ManualToolContent = {
	whatItIs: `Open a CSV or TSV file as a table, change cells, search, sort, look at statistics for each column and draw a chart. When you save, every value you did not touch is written exactly as it was in the file.

That last point is the reason to use this and not a spreadsheet for a quick correction. Excel turns 00123 into 123, long numbers into 1.23457E+15 and some product codes into dates, and saves the damage without asking. Here every cell stays text.

## Four views of one file

- Table: click a cell to change it, press a column name to sort, add or delete rows
- Columns: what each column holds, how much of it is filled, and its smallest, largest and most frequent values; this is also where you rename or delete a column
- Chart: bar, line, pie, scatter or histogram from any column of numbers
- Text: the raw file, which you can also edit or paste into

## What the sample shows

The table at the start has seven days of visitors in four cities. The Columns view recognizes the first column as dates from 2026-03-02 to 2026-03-08. For visitors it counts six filled cells and one empty, a sum of 4351, a mean of 725.17 and a median of 681.5. The empty cell does not count as zero, which would have pulled the mean down to 621.57.

Sorting puts 276 first and 1304 last, with the empty row at the end. Numbers are compared as numbers, so 1020 does not land before 276, as it would in alphabetical order.

## Separators and special characters

The separator is recognized: comma, semicolon, tab or pipe. Files from a German or French Excel use semicolons, since the comma is the decimal sign there. If the guess is wrong and everything sits in one column, set Separator by hand. Older files that are not in UTF-8 are read as Windows-1252, and the line above the table says so.

If a quotation mark is never closed, a CSV cannot be read reliably. The page then names the row where reading goes wrong.

## Tidy up

One press removes spaces around values, empty rows, and rows that repeat an earlier one completely. A message says how many of each there were, and Undo brings them back.

## Limits

Excel files (.xlsx) have to be converted first. The page has no formulas and no way to join two files. How much fits depends on the memory of your device: a file with 100,000 rows opened in about a third of a second on our test machine, and several million rows are better kept in a database.`,
	features: [
		"Cells you can edit in place, with undo, search and sorting that knows numbers and dates",
		"Statistics for each column: filled cells, range, mean, median, outliers and frequent values",
		"Bar, line, pie, scatter and histogram charts, saved as PNG or SVG",
		"Leading zeros, long numbers and signs stay untouched on saving",
		"Detects separator and encoding, with a manual choice for the separator",
		"Saves as CSV, TSV or JSON",
	],
	howToUse: {
		name: "How to view and edit a CSV file",
		steps: [
			{ name: "Open the file", text: "Drop it on the page or paste the data under Text." },
			{ name: "Check the structure", text: "Look at the line with rows and columns. Correct Separator or First row holds the column names if needed." },
			{ name: "Edit", text: "Under Table, click a cell and type. Press a column name to sort the rows. To rename a column, click its name under Columns." },
			{ name: "Examine", text: "Open Columns for the figures or Chart for a picture." },
			{ name: "Save", text: "Press Download CSV, TSV or JSON. If a search or a sort is active, the file has those rows in that order." },
		],
	},
	faqs: [
		{ question: "Will my leading zeros survive?", answer: "Yes. Postcodes, phone numbers and article numbers are kept as text and saved unchanged. They disappear only if you open the file in a spreadsheet afterwards." },
		{ question: "How do I open the CSV correctly in Excel?", answer: "Use Data, From Text/CSV in Excel and set such columns to Text. A double click on the file lets Excel guess." },
		{ question: "Why are all my values in one column?", answer: "The wrong separator is in use. Choose Semicolon, Tab or Pipe under Separator until the columns appear." },
		{ question: "Does a download contain only the rows I searched for?", answer: "Yes. The note next to the buttons says how many rows will be saved. Clear the search to get all of them." },
		{ question: "Is the file uploaded?", answer: "No. It is read and changed inside this tab, and closing the tab discards everything you did not download." },
	],
	seoDescription: "Open a CSV or TSV file as a table. Edit cells, search, sort, see column statistics and charts, and save it with leading zeros and long numbers intact.",
};
