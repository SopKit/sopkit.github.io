import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `You get an Excel workbook with one sheet for each table found in the PDF. Amounts are stored as real numbers, so SUM, sorting and charts work at once, without the green corner that warns about "number stored as text".

## What happens to a cell

- 45.00 becomes the number 45 with a format that shows two decimals.
- 1,250.00 becomes 1250 and is shown as 1,250.00.
- -5% becomes -0.05 and is shown as -5%.
- (240.00), the way accountants write a loss, becomes -240.
- 007 stays text, or its zeros would vanish.
- A card or account number with 16 digits stays text too, because Excel is exact only up to 15.
- An empty cell stays empty and the cells after it do not move.

We opened the workbook made from our stock list and looked at the values inside. Of 36 cells in six columns, 14 were numbers, and every one stood in its own column. The column widths follow the longest text.

## Which PDFs work

The PDF has to contain text, as files from accounting programs, banks and spreadsheets do. Try to mark a word with the mouse in your reader: if that works, the table can be read. Lines around the cells help, but tables without lines are found as well.

A scan or a photo of a table does not work, and you are told so.

## When the result needs a hand

Two tables side by side can be taken for one. Headings that span several columns end up in the first of them. If columns are merged or split in the wrong place, type their left edges in Column edges, for example 90, 320, 410. The unit is points: 72 to an inch, counted from the left side of the page.

A German or French PDF writes 1.250,00. Usually the tool notices this by itself. With very few numbers it cannot, so set Decimal mark in the PDF to Comma.

Always compare one total with the PDF before you rely on the sheet.`,
	features: [
		"Real numbers, percentages and negative amounts",
		"One sheet for each table",
		"Empty cells keep their place",
		"Codes with zeros in front and long numbers stay as text",
		"One sheet for a table that runs over several pages",
		"Reads locked statements with their password",
	],
	howToUse: {
		name: "How to convert a PDF table to Excel",
		steps: [
			{ name: "Choose the PDF", text: "Add the file. If it is a bank statement with a password, type that in Open password." },
			{ name: "Limit the pages", text: "Enter the pages with tables in Pages, for example 2-5. It is quicker and leaves out covers and notes." },
			{ name: "Convert", text: "Press Convert to Excel. The summary lists rows, columns and how many cells became numbers." },
			{ name: "Open the workbook", text: "Download the .xlsx file and compare one sum with the PDF." },
		],
	},
	faqs: [
		{ question: "Does it open in Google Sheets and LibreOffice?", answer: "Yes. It is an ordinary .xlsx file." },
		{ question: "Are formulas brought back?", answer: "No. A PDF holds only the results. A total arrives as a number, not as a SUM." },
		{ question: "Why are my dates text?", answer: "03/04/2026 can mean April or March, and a wrong guess would be hard to notice. Mark the column in Excel and use Data, Text to Columns, where you can say which order it is." },
		{ question: "Can I keep all values as text?", answer: "Yes. Set Numbers to Keep as text, and each cell holds what is printed." },
		{ question: "Does it copy colours and borders?", answer: "No, only the contents and sensible column widths." },
		{ question: "What if there is text around the table?", answer: "It is left out. Set Keep to All text on the page to get a sheet with every line." },
	],
	seoDescription: "Convert PDF tables to Excel with real numbers you can add up. Empty cells keep their column, codes like 007 keep their zeros, and long tables are joined.",
};
