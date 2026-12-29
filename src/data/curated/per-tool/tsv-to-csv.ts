import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Convert TSV, a table with tabs between the cells, into CSV with commas. Cells copied from Excel or Google Sheets are TSV as well, so you can paste them straight in.

## What changes

A tab becomes a comma, and a cell that contains a comma, a quotation mark or a line break is put in quotation marks. "1,5" stays one cell that way. All values stay text: 0042 keeps its zeros, and dates are not touched.

If you copy a range in Excel, the clipboard holds the values as they are shown. A price displayed as ₹1,250 arrives as ₹1,250. If you need more decimals, change the number format before you copy, and widen columns that show only ####.

## Files that only look like TSV

Some programs line their columns up with spaces. That is not TSV, and the result would be one wide column. You can recognise it in a text editor: move the cursor through the gap. If it jumps, the gap is a tab. If it moves in small steps, the gap is made of spaces.

Another case are files called .txt from accounting programs. Many of these are TSV inside, and they work here.

## Opening the result

Excel on Windows needs a mark at the start of the file to recognise UTF-8. Without it, é, ₹ or हिन्दी appear as rows of odd signs. Switch the option on for Excel and leave it off for a database or a script.`,
	features: [
		"Reads files and pasted cells from a spreadsheet",
		"Quotation marks where a cell needs them",
		"Leading zeros and dates stay as they are",
		"Every cell is treated as text",
		"Optional UTF-8 mark for Excel",
	],
	howToUse: {
		name: "How to convert TSV to CSV",
		steps: [
			{ name: "Add the table", text: "Open a TSV or TXT file, or paste cells from a spreadsheet." },
			{ name: "Think of the target", text: "Switch on the UTF-8 mark if Excel will open the file." },
			{ name: "Run it", text: "Press Run TSV to CSV." },
			{ name: "Download", text: "Save result.csv." },
		],
	},
	faqs: [
		{ question: "What is the difference between TSV and CSV?", answer: "Only the separator. A tab hardly ever occurs in a text, so TSV needs fewer quotation marks." },
		{ question: "Can I rename .tsv to .csv?", answer: "That does not change the content. Some programs detect the tabs anyway, many do not." },
		{ question: "Does it work with several sheets?", answer: "One table at a time." },
		{ question: "Can I get semicolons?", answer: "Yes, with the delimiter converter." },
	],
	seoDescription: "Convert TSV or cells copied from a spreadsheet to CSV. Adds quotation marks where needed, keeps leading zeros and can mark the file for Excel.",
};
