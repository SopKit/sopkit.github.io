import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Make an Excel workbook from a CSV file or a pasted table. Numbers become real numbers that can be added up, while codes such as 00123 stay text and keep their zeros.

## Why not open the CSV in Excel?

Excel guesses, and its guesses change data. 00123 becomes 123, 1-2 becomes a date, and a card number with 16 digits ends in a zero, because Excel keeps only 15 digits. If the file uses semicolons and your Excel expects commas, everything lands in column A. Accents turn into signs like Ã©.

A workbook has none of these problems. Each cell says what it is, and the person who gets the file only has to open it.

## How the columns are read

With the option for numbers on, a column becomes a number column only if every filled cell in it is a number and none has zeros in front or more than 15 digits. true and false become real truth values. The summary names the columns that were converted, for instance "Number columns: id, quantity". Switch the option off if every cell should stay exactly as written.

Dates stay text. 05/01/2026 may mean 5 January or 1 May, and the converter does not decide that for you. In Excel, Data, Text to Columns turns such a column into dates once you say in which order they are written.

The separator is found automatically: comma, semicolon, tab or pipe. The first row becomes the header row.`,
	features: [
		"Keeps leading zeros and long numbers",
		"Real numbers and truth values, column by column",
		"Finds the separator on its own",
		"Tells you which columns became numbers",
		"Reads a file or a pasted table",
	],
	howToUse: {
		name: "How to convert CSV to Excel",
		steps: [
			{ name: "Add the data", text: "Open a CSV or paste the rows." },
			{ name: "Decide about numbers", text: "Leave the option on, or switch it off to keep every cell as text." },
			{ name: "Run it", text: "Press Run CSV to XLSX." },
			{ name: "Download", text: "Open table.xlsx in Excel, LibreOffice or Google Sheets." },
		],
	},
	faqs: [
		{ question: "How many rows can it take?", answer: "A sheet in the XLSX format holds 1,048,576 rows. The memory of your device is the limit before that with wide tables." },
		{ question: "Are formulas kept?", answer: "Text that starts with = is stored as text and is not calculated." },
		{ question: "Can I put several CSV files into one workbook?", answer: "Not here. Convert them one by one and move the sheets together in Excel." },
		{ question: "Does it keep colours?", answer: "A CSV has none. You can format the workbook afterwards." },
	],
	seoDescription: "Convert CSV to an Excel XLSX file. Leading zeros and long numbers stay intact, number columns become real numbers and the separator is found for you.",
};
