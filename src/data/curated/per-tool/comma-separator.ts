import type { ManualToolContent } from "../../tool-manual-content";

// Behaviour checked in tests/unit/comma-separator.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Copy a column from Excel or Google Sheets, paste it here and get the same values in one row with commas between them. A second tab does the reverse and turns a comma-separated row back into one item per line.

## From a column to a query

The example column holds Mumbai, Delhi, Bengaluru, an empty cell and Pune. Straight away the result is: Mumbai, Delhi, Bengaluru, Pune. The empty cell does not leave a double comma, and there is no comma after the last item.

Two settings make it usable in other places:

- Single quotes and round brackets give ('Mumbai', 'Delhi', 'Bengaluru', 'Pune'), ready to go after IN in an SQL query. A name such as O'Brien becomes 'O''Brien', which is how standard SQL writes an apostrophe inside a string.
- Double quotes and square brackets give ["Mumbai", "Delhi", "Bengaluru", "Pune"], which is valid JSON and also a JavaScript or Python list.

Use quotes for SQL only with values you trust. Pasting lists into queries by hand is fine for a one-off report; a program should pass values as parameters.

## Items that contain a comma

"Panaji, Goa" in a comma-separated row looks like two places. The page counts such items and warns you as long as quotes are off. Turn on double quotes, or separate with a semicolon or a vertical bar.

Going the other way, a comma inside quotes does not split. Mumbai, Delhi, "Panaji, Goa", Pune gives four lines, not five, and the quote marks are removed. An apostrophe in the middle of a word is left alone.

## Separators

Besides comma and space there is a comma alone, for fields that reject spaces, such as many tag and ID boxes. Semicolon is the separator that Outlook expects between email addresses and that Excel uses in CSV files where the comma is the decimal mark. Tab moves the row into neighbouring spreadsheet cells when you paste it.

## Limits

Only one column at a time makes sense here. If you copy two columns, each row arrives as one item with a tab in the middle. For a whole table, save it as CSV or use the TSV to CSV converter. Spaces at the start and end of each item are always trimmed.`,
	features: [
		"Column to comma-separated row, and back again",
		"Comma, semicolon, vertical bar, tab or space as the separator",
		"Single or double quotes, with quotes inside an item escaped correctly",
		"Round brackets for SQL IN lists, square brackets for JSON arrays",
		"Warns when an unquoted item already contains the separator",
		"Skips empty cells and can remove duplicates",
	],
	howToUse: {
		name: "How to turn a column into a comma-separated list",
		steps: [
			{ name: "Copy the column", text: "Select the cells in your spreadsheet, copy them and paste into One item per line." },
			{ name: "Choose the separator", text: "Comma and space suits text. Pick Comma only for ID fields, or Semicolon for Outlook addresses." },
			{ name: "Add quotes if needed", text: "For SQL choose 'Single' and ( ) for SQL IN. For code choose \"Double\" and [ ] for an array." },
			{ name: "Copy the row", text: "Press Copy. To go the other way, open the Commas to lines tab." },
		],
	},
	faqs: [
		{ question: "How do I convert an Excel column to a comma-separated list?", answer: "Copy the cells and paste them into the box; each cell becomes one line and the row with commas appears below. In recent Excel versions the formula =TEXTJOIN(\", \",TRUE,A1:A20) does the same inside the sheet." },
		{ question: "How do I put quotes around every item?", answer: "Set Quotes around each item to 'Single' or \"Double\". Quotes already inside an item are escaped for you." },
		{ question: "How do I turn commas into new lines?", answer: "Open the Commas to lines tab, paste the row and keep Split at on Comma." },
		{ question: "Why does it say an item already contains the separator?", answer: "One of your items has a comma in it, for example \"Panaji, Goa\". Without quotes it would be read as two items." },
		{ question: "Is the result a CSV file?", answer: "It is one row of CSV if you choose double quotes and no brackets. For several rows and columns use a CSV converter." },
	],
	seoDescription: "Turn a spreadsheet column into a comma-separated list, with quotes for SQL or JSON, or split a list back into lines. Warns about stray commas.",
};
