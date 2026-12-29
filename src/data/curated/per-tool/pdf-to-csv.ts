import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `The tables of your PDF come out as CSV files, one for each table. Cells stay in their column even when some of them are empty, and numbers are written so that a program can calculate with them: 1,250.00 in the PDF becomes 1250.00 in the file.

## One bank statement, start to finish

The sample had the columns Date, Description, Withdrawal, Deposit and Balance. In a statement one of the two amounts is always missing, and that is where simple converters go wrong: they push the balance into the empty column. Three of the lines from our file:

- 02/03/2026,"UPI payment to Sharma General Store, sector 4",340.00,,12160.00
- 05/03/2026,Salary for February,,48000.00,60160.00
- 11/03/2026,Interest,,212.40,55372.40

The first description ran over two lines in the PDF. It is one cell again, with quotes around it because it contains a comma. You can check the sums: 12,500 minus 340 is 12,160, and 12,160 plus 48,000 is 60,160.

## Settings that matter

- Numbers: "Plain" removes the separators for thousands and turns (120.00) into -120.00. "As printed" changes nothing.
- Decimal mark in the PDF: 1.250 is a thousand and something in Germany and one and a quarter in India. The tool looks at all numbers to decide. Tell it yourself if the file has only a few.
- Join a table that runs over several pages: gives one file, with the repeated header row only once.
- Mark the file as UTF-8 for Excel: switch this on if Excel shows strange letters in place of ₹ or é.

## If the columns are cut in the wrong place

Tables without lines are recognised by the gaps between the columns. When two columns almost touch, type the edges yourself under Column edges, in points from the left side of the page. An A4 page is 595 points wide, and one centimetre is 28.3 points.

Codes with a zero in front, such as 0412, and numbers with more than 15 digits, such as card numbers, are left exactly as they are printed.`,
	features: [
		"Finds tables with and without drawn lines",
		"Keeps empty cells in their column",
		"Joins text that is wrapped inside a cell",
		"Understands 1,234.50 and 1.234,50",
		"Joins tables across pages",
		"Column edges by hand for difficult pages",
		"UTF-8 mark for Excel",
	],
	howToUse: {
		name: "How to get a table from a PDF into CSV",
		steps: [
			{ name: "Choose the PDF", text: "Drop the file and enter the pages with the table in Pages." },
			{ name: "Set the numbers", text: "Leave Numbers on Plain for calculations. Choose the decimal mark if you know it." },
			{ name: "Convert", text: "Press Convert to CSV. The tool says how many rows and columns it found and shows them." },
			{ name: "Compare and save", text: "Check a few rows against the PDF, then download the CSV." },
		],
	},
	faqs: [
		{ question: "It says no table was found. What can I do?", answer: "Choose All text on the page under Keep to get every line, or type the column edges. A single column of text does not count as a table." },
		{ question: "Excel puts everything into one column. Why?", answer: "Excel follows the regional settings, and in many countries it expects semicolons. Open it through Data, From Text/CSV and choose the comma, or use the converter to Excel." },
		{ question: "Excel dropped the zeros of my codes. Are they lost?", answer: "They are in the CSV; Excel removes them when it opens the file. Import the column as text, or use the .xlsx converter, which stores such codes as text." },
		{ question: "Can it read a scanned statement?", answer: "No. A scan has no text inside. OCR can read the letters, but it does not keep the columns." },
		{ question: "Are dates changed?", answer: "No, 02/03/2026 stays as printed, because only you know if it means March or February." },
	],
	seoDescription: "Extract tables from a PDF to CSV. Empty cells stay in their column, numbers are ready for sums, wrapped cells are joined, and tables may span pages.",
};
