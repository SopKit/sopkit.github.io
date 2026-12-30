import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `To turn an Excel file into a PDF, choose the workbook, tick the sheets you want and press Create PDF. All columns are fitted to one page width, wide sheets are turned to landscape, and the text stays selectable and searchable. Excel itself is not needed.

Dates, currencies, percentages and thousands separators are printed the way the cell shows them, not as the bare number stored underneath. Cell colours, bold and italic text, borders, alignment, merged cells and column widths come along too.

## How small will the text get?

That is the real question with a wide sheet, so the result line tells you. We converted Microsoft's Financial Sample workbook, which has 16 columns and 700 rows of sales:

- A4, all columns on one page: 14 landscape pages at 59% of the original size. Text is about 6.5 pt, readable on screen but hard on paper.
- A3 with the same setting: 85%, so about 9.4 pt.
- A4 with Full size, extra columns on more pages: 48 pages at 11 pt, with the columns split over several sheets.

If the text comes out below about 7 pt, choose larger paper, or hide the columns your reader does not need, save the workbook and convert it again. Hidden rows and columns stay out of the PDF unless you ask for them, and you are told how many were skipped.

## Long lists

The heading row is repeated at the top of each page. If the workbook defines print titles or frozen rows, those are used. Otherwise the first row is. Several sheets go into one PDF, each starting on a new page with its own bookmark, and the footer shows the sheet name and page number.

## What is not carried over

- Charts, pictures and shapes. The list under Before you convert says which sheets have them.
- Conditional formatting and the striped colours of Excel tables, because the file stores them as rules and not as cell colours.
- The original typeface. Text is set in Liberation Sans, which has the same letter widths as Arial.
- Print areas, manual page breaks, and headers and footers set in Excel.
- Formulas are not recalculated. The PDF shows the results that were saved last.

## Dates that look different from your screen

Excel's short date is not fixed in the file. It follows the computer, so 4 March appears as 04-03-2026 in India and 3/4/2026 in the United States. Set Short dates and digit grouping to the country you want. This changes such dates and the comma pattern, for example 12,34,567 instead of 1,234,567. Dates with a format of their own, like 04-Mar-26, are left alone.

## Hindi and other scripts

Latin, Greek and Cyrillic letters are real text in the PDF, and so are Hindi, Marathi, Bengali, Gujarati, Kannada, Malayalam, Odia, Punjabi, Tamil and Telugu. Arabic, Chinese, emoji and other characters outside the fonts are drawn as small pictures using the fonts on your device. They look right but cannot be searched or copied, and a note names the scripts and the number of cells. Sheets that run from right to left are printed from left to right.

## Files it refuses

Old .xls files, .xlsb, .ods and workbooks with a password cannot be read. Open them in Excel or LibreOffice and save a copy as .xlsx without a password. The file may be up to 100 MB, and a single PDF stops at 5,000 pages.`,
	features: [
		"Fits all columns on one page width and reports the resulting text size",
		"Portrait, landscape or automatic, on A4, A3, US Letter, US Legal or Tabloid",
		"Prints dates, currency, percent and digit grouping as formatted in the cell",
		"Keeps fills, borders, bold text, alignment, merged cells and wrapped text",
		"Puts several sheets into one PDF with a bookmark for each",
		"Repeats the heading row and adds sheet names and page numbers",
		"Lists charts, hidden rows and unsupported scripts instead of dropping them silently",
	],
	howToUse: {
		name: "How to convert an Excel sheet to PDF",
		steps: [
			{ name: "Open the workbook", text: "Use Choose an Excel workbook or drop it here. The sheets are listed with their number of rows and columns." },
			{ name: "Pick the sheets", text: "Tick what you need under Sheets to print and read the notes under Before you convert, if there are any." },
			{ name: "Set the page", text: "Scaling starts at All columns on one page and Orientation at Automatic. Change Paper size, Margins or the date style if needed." },
			{ name: "Create the PDF", text: "Press Create PDF and look at the scale and text size in the result line." },
			{ name: "Check and save", text: "Look through the Preview, then press Download PDF. Changing a setting lets you create a new version." },
		],
	},
	faqs: [
		{ question: "How do I convert Excel to PDF without cutting off columns?", answer: "Leave Scaling on All columns on one page. Every column is then shrunk to fit the page width, and the rows continue on as many pages as they need." },
		{ question: "Can I convert Excel to PDF in landscape?", answer: "Yes. Automatic uses landscape when the sheet is wider than a portrait page or when the workbook asks for it, and you can also fix Orientation to Landscape or Portrait." },
		{ question: "How do I put all sheets into one PDF?", answer: "Tick all of them under Sheets to print. They are placed one after another in a single file, with a bookmark for each sheet." },
		{ question: "Why is a cell empty in the PDF although it has a formula?", answer: "The workbook was saved by a program that did not store the result. Open it in Excel, save it and convert it again. A note tells you how many cells are affected." },
		{ question: "Will my charts appear in the PDF?", answer: "No, only cells are converted. For a sheet with charts, use File > Export in Excel or File > Export As in LibreOffice." },
		{ question: "Is my spreadsheet uploaded?", answer: "No. The workbook is read and the PDF is written by your own browser, so it also suits salary lists and other private tables." },
		{ question: "Why are there grid lines that my sheet does not have?", answer: "They are added so that rows are easy to follow. Switch off Grid lines around cells to keep only the borders drawn in the workbook." },
	],
	seoDescription: "Convert Excel to PDF with all columns on one page. Choose landscape, A4 or A3, keep dates, currency, colours and borders, and combine several sheets.",
};
