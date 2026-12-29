import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn an Excel workbook into CSV files, one for each sheet. Dates come out as 2026-01-05, long numbers in full and item numbers such as 0017 with their zeros.

## What Excel's own export gets wrong

Save As, CSV in Excel writes only the open sheet, and it writes the cells as they look on the screen. A number shown as 1.2E+12 or rounded to two places reaches the file in that form, and the digits are lost. This converter reads the stored values instead. With Cell values set to As shown in Excel you get the other behaviour, for a report where the look counts.

## What you receive

- All sheets, unless you enter a name in Sheet name. Several files are also offered together as a ZIP
- The last calculated result of a formula, not the formula
- Dates with the time only if there is one, for example 2026-01-06 14:30:00
- Cells with a line break or a comma in quotation marks, as the CSV standard asks
- Hidden sheets, rows and columns, unless you switch them off

Colours, column widths, pictures, charts and merged cells have no place in CSV. In a merged range, the first cell holds the value and the others are empty.

## Before you send the file on

Look at the hidden parts. They often hold cost prices or notes that nobody meant to share, and a CSV shows them to everyone. For a German or Indian colleague who opens the file in Excel, choose the semicolon if their Excel uses a decimal comma, and mark the file as UTF-8 so that ₹ and accents appear correctly.`,
	features: [
		"Every sheet as its own file, or one by name",
		"Stored values or the values as shown",
		"Dates in the form YYYY-MM-DD",
		"Comma, semicolon or tab",
		"Hidden rows and sheets can be left out",
	],
	howToUse: {
		name: "How to convert XLSX to CSV",
		steps: [
			{ name: "Open the workbook", text: "Choose an XLSX file." },
			{ name: "Pick the sheet", text: "Leave Sheet name empty for all of them." },
			{ name: "Choose the values", text: "Full numbers for data, As shown in Excel for a printed look." },
			{ name: "Run it", text: "Press Run XLSX to CSV and download the files." },
		],
	},
	faqs: [
		{ question: "Can it open old XLS files?", answer: "No. Open the file in Excel or LibreOffice and save it as XLSX first." },
		{ question: "What about a workbook with a password?", answer: "Remove the password in Excel first. The content is encrypted until then." },
		{ question: "Why are some formula cells empty?", answer: "The program that made the file never stored a result. Open it in Excel, save it and try again." },
		{ question: "Why does Excel drop my leading zeros when I open the CSV?", answer: "Excel reads the column as numbers. Use Data, From Text/CSV and set the column to Text. The zeros are in the file." },
	],
	seoDescription: "Convert an Excel workbook to CSV, one file per sheet. Keeps full numbers, leading zeros and real dates, with a choice of separator and hidden rows.",
};
