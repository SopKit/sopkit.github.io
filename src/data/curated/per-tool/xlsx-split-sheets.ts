import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Split an Excel workbook into one file per sheet. Each department, month or branch gets its own XLSX, and nobody receives the sheets that are not meant for him.

## What is in the new files

The values of the cells: texts, numbers, dates and true or false. Formulas are replaced by their last result. That is on purpose, since a formula that points to another sheet would break without it.

Colours, column widths, charts, comments and drop-down lists are not taken over. If you need them, do it in Excel: right-click the sheet, Move or Copy, choose (new book) and Create a copy. For three sheets that is fine. For thirty, this tool is faster, and you format the few that need it.

## Names

Each file is called like its sheet, Orders.xlsx and so on. Signs that are not allowed in file names are replaced. All of them can be downloaded together as a ZIP.

## Check for hidden sheets

A workbook can contain sheets you do not see, with prices, salaries or old versions. They come out as files here, which is a good way to find them. Look through the list before you send the original file to somebody.

If you only want the data for another program, convert to CSV instead. A CSV is smaller and can be read by everything. For a printed report, make a PDF.`,
	features: [
		"One XLSX for each sheet",
		"Files named after the sheets",
		"Formulas become fixed values",
		"Shows hidden sheets as well",
		"ZIP with all files",
	],
	howToUse: {
		name: "How to split a workbook",
		steps: [
			{ name: "Open the workbook", text: "An XLSX file." },
			{ name: "Run it", text: "Press Run XLSX Split Sheets." },
			{ name: "Look through the list", text: "Leave out what should not be passed on." },
			{ name: "Download", text: "Single files, or all of them as a ZIP." },
		],
	},
	faqs: [
		{ question: "Can I split one sheet by a column, such as the city?", answer: "Not here. Save the sheet as CSV and use the tool that splits by the values of a column." },
		{ question: "Are the formulas lost?", answer: "In the new files, yes. Your original is not changed." },
		{ question: "Does it open XLS or ODS?", answer: "No, only XLSX. Save the file in that format first." },
		{ question: "Is the workbook uploaded?", answer: "No. It is read and split in your browser." },
	],
	seoDescription: "Split an Excel workbook into one XLSX file per sheet, named after the sheet. Formulas become values, and all files can be downloaded as a ZIP.",
};
