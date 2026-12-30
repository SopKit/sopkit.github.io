import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Convert CSV into TSV, where a tab stands between the cells. A text in that form can be pasted into Excel, Google Sheets or LibreOffice and lands in the right columns at once.

## A quick way into a spreadsheet

Paste a CSV into Excel and each row ends up in one cell. Paste the TSV and you have a table. That is the most common reason for this conversion: no import, no saved file, just copy and paste.

Two other uses come up often. Bulk loaders of databases take TSV, PostgreSQL with COPY for example, and so do many programs in biology and language research. And in a terminal, cut -f2 table.tsv gives the second column, which is not safe with CSV, since commas in quotation marks count as separators for cut.

## Cells that contain tabs or line breaks

Such cells are put in quotation marks, which spreadsheets understand. Simple tools like cut and COPY in its text format do not. They would see an extra column. If your target is one of those, replace the tabs in your data before you convert.

There is a stricter definition, registered as text/tab-separated-values, which forbids tabs inside cells altogether. Most real files keep to it because tabs are so rare.

## Zeros and dates after pasting

The TSV holds 00123 correctly. A spreadsheet drops the zeros when you paste, because it takes the cell for a number. Format the empty columns as text first and then paste, or make an XLSX with the converter for that.`,
	features: [
		"Detects comma, semicolon or pipe",
		"Removes quotation marks that a tab makes needless",
		"Keeps the content of all cells",
		"Handles line breaks inside cells",
		"Result can be pasted into any spreadsheet",
	],
	howToUse: {
		name: "How to convert CSV to TSV",
		steps: [
			{ name: "Add the data", text: "Open a CSV file or paste it." },
			{ name: "Run it", text: "Press Convert to TSV." },
			{ name: "Copy the result", text: "Use Copy and not the mouse, so no tab is lost." },
			{ name: "Paste", text: "Click the first cell in your spreadsheet and paste." },
		],
	},
	faqs: [
		{ question: "Why do I see spaces instead of tabs?", answer: "A browser shows a tab as a wide gap. The copied text contains real tabs." },
		{ question: "Which ending should the file have?", answer: ".tsv. Some programs also accept .tab or .txt." },
		{ question: "Can I convert back?", answer: "Yes, with TSV to CSV, without any loss." },
		{ question: "Is TSV smaller?", answer: "A little, because fewer quotation marks are needed." },
	],
	seoDescription: "Convert CSV to TSV and paste it straight into Excel or Google Sheets. Quoted commas are handled correctly and all values stay as they are.",
};
