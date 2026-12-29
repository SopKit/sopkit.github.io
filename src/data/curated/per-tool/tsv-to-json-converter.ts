import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Paste cells copied from Excel, Google Sheets or a database client and get JSON. Copied cells are tab-separated text, so there is no need to save a file first.

## From a spreadsheet in two steps

Select the range with its header row, copy it, and paste it here. The clipboard holds the cells with a tab between them and a line break after each row. The header "sku", "name", "stock" with the row "A-7", "Green tea", "12" gives { "sku": "A-7", "name": "Green tea", "stock": 12 }.

You get what the spreadsheet shows and not what it stores. A price formatted as "₹1,250" is copied with the sign and the comma, and so it stays text in the JSON. Set the cells to a plain number format before you copy if you need numbers.

## Tabs compared with commas

TSV hardly ever needs quotation marks, because tabs are rare inside cells. Addresses and sentences with commas pass without trouble. There are two exceptions. A cell with a line break is put in quotation marks by Excel, and the tool reads those correctly. Some database programs write a tab inside a cell as the two characters \\t, and these stay as they are.

## If everything lands in one key

Then the text has no tabs. This happens when a table is copied from a PDF or a web page that uses spaces, or when an editor replaced tabs by spaces while pasting. Copy again from the source, or use the CSV to JSON converter, which looks for commas, semicolons and pipes.

## Files

Exports named .tsv or .tab can be opened directly. A .txt file from Excel, saved as "Unicode Text", is also tab-separated and is written in UTF-16, which the tool detects.`,
	features: [
		"Accepts cells pasted straight from Excel or Google Sheets",
		"Opens .tsv, .tab and tab-separated .txt files, UTF-16 included",
		"Reads number columns as numbers and codes as text",
		"List of objects, list of lists or an object by first column",
		"Tells you when the text has no tabs, so spaces are not mistaken for columns",
	],
	howToUse: {
		name: "How to convert copied cells to JSON",
		steps: [
			{ name: "Copy the cells", text: "Select the range with its header row and copy it." },
			{ name: "Paste", text: "Put it into TSV text." },
			{ name: "Choose the shape", text: "Pick the form your program expects under Shape." },
			{ name: "Copy the JSON", text: "Press Copy JSON or download the file." },
		],
	},
	faqs: [
		{ question: "What is a TSV file?", answer: "A text file with one row on each line and a tab between the cells. TSV stands for tab-separated values." },
		{ question: "Do I need a header row?", answer: "For objects yes, because the header gives the keys. Without one, choose List of lists." },
		{ question: "Why are my numbers in quotation marks?", answer: "The column holds at least one cell that is not a plain number, such as a currency sign, a thousands comma or a dash." },
		{ question: "Can I turn the JSON back into cells?", answer: "Yes, the JSON to TSV converter writes text that can be pasted into a spreadsheet." },
	],
	seoDescription: "Paste cells from Excel or Google Sheets and get JSON. Tabs are recognised, number columns become numbers, and codes with leading zeros stay text.",
};
