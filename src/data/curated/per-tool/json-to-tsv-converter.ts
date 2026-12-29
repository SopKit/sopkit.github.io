import type { ManualToolContent } from "../../tool-manual-content";

// Tabs inside fields: IANA registration of text/tab-separated-values.
export const content: ManualToolContent = {
	whatItIs: `Turn a JSON list into rows you can paste straight into Excel or Google Sheets. Cells are separated by tabs, and a spreadsheet puts tab-separated text from the clipboard into columns by itself, with no import dialog.

## From records to columns

Every object is a row and every key a column. Records do not need the same keys: in the sample, only the second order has a coupon, so the first gets an empty cell in that column. The order of the columns is the order in which the keys appear for the first time.

Nested objects are taken apart. { "customer": { "city": "London" } } goes into a column named customer.city. Turn the option off, and the whole object lands in one cell as JSON. Lists inside a record always stay in one cell, for example ["red","blue"], because they have no fixed number of columns.

API answers often wrap the records, as in { "total": 2, "orders": [ … ] }. If there is exactly one such list, the tool takes it and says which one. With two or more lists it cannot know which you mean and makes a single row, so copy the list you want first.

## What a spreadsheet does with the paste

- Codes such as 007 lose their zeros, and IDs with more than 15 digits are rounded. The TSV still has all digits. Set the columns to Text before you paste.
- A cell that starts with = is run as a formula. Look over data from strangers before pasting it.
- Things that look like dates, such as 3-4, may be turned into dates.

## Tabs and line breaks inside values

A cell that holds a tab, a line break or a quotation mark is put in double quotes, as in CSV. Excel and Google Sheets understand this. Strict TSV readers do not: the registered format forbids tabs in a field altogether. If your target is a database import, clean such values first.

If a file has to be opened in a program that expects commas, use the JSON to CSV converter.`,
	features: [
		"Paste-ready columns for Excel, Google Sheets and LibreOffice",
		"Columns from all records, also when keys are missing in some",
		"Nested objects as columns with dotted names",
		"Finds the list inside a wrapped API answer",
		"Long numbers and decimals copied digit by digit",
		"Header row can be left out",
	],
	howToUse: {
		name: "How to move JSON into a spreadsheet",
		steps: [
			{ name: "Paste the JSON", text: "Put the list into JSON text, or open a file." },
			{ name: "Decide on nested fields", text: "Leave Give nested fields their own columns on for a flat table." },
			{ name: "Copy", text: "Press Copy TSV. The line under the result says how many rows and columns there are." },
			{ name: "Paste into the sheet", text: "Click the first cell and paste. For a file, use Download .tsv." },
		],
	},
	faqs: [
		{ question: "Why does everything land in one column?", answer: "The tabs were lost on the way, usually in a chat or an editor. Copy directly from this page into the sheet." },
		{ question: "Can I leave out the column names?", answer: "Yes, turn off First row holds the names. That helps when you add rows to an existing table." },
		{ question: "How are null and true written?", answer: "null becomes an empty cell. true and false are written as words." },
		{ question: "Does it accept JSON Lines?", answer: "No, it needs one JSON document. Turn the lines into a list with the JSON Lines to JSON tool first." },
		{ question: "TSV or CSV, which is better?", answer: "TSV for the clipboard and for text full of commas. CSV when a program asks for a file, because more programs accept it." },
	],
	seoDescription: "Convert JSON to tab-separated rows and paste them into Excel or Google Sheets. Flattens nested fields and finds the list inside an API response.",
};
