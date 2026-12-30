import type { ManualToolContent } from "../../tool-manual-content";

// Written from CsvColumnExtractorTool.tsx and src/lib/csv/table.ts. Results were read from the running page.
export const content: ManualToolContent = {
	whatItIs: `Open a CSV file, tick the columns you want and save a new file with only those, in the order you choose. The original is not changed. It is meant for the export with forty columns of which somebody needs three.

## An export cut down to a mailing list

The contact list on the page has the columns name, email, phone, zip and team. Ticked are email, name and zip, in this order, and the result is

email,name,zip
ada@example.com,"Lovelace, Ada",00501
linus@example.com,Linus Berg,10001
grace@example.com,Grace Kim,02139

Two things happened on the way. "Lovelace, Ada" kept its quotes, so the comma in the name does not break the row. And four rows became three: Linus Berg was listed twice with different phone numbers, and without the phone column both rows are the same. Remove repeated rows is on for this reason. Turn it off if every row counts, for example with sales, where two equal lines can be two purchases.

## Keep or remove

Keep ticked columns is for picking a few out of many. Remove ticked columns is quicker when only one or two have to go, such as a column with birthdays or salaries before you pass a file on. Ticking phone and team for removal would leave name, email and zip in their old order.

When you keep columns, the list Order in the new file has arrows for each one. This is useful for an import that expects a fixed order.

## Codes and separators

The cells are copied as text. 00501 stays 00501, and a long card or order number is not turned into 1.23E+15, as it can happen when you delete the columns in Excel and save again.

Commas, semicolons, tabs and pipes are recognised, and the new file uses the same one as the old. If the preview shows everything in one column, set the Separator by hand. If the file has no names in its first row, turn off First row holds the column names, and the columns are numbered.

A removed column is really gone from the new file. If you need a link between the rows and the old data later, keep an ID column.`,
	features: [
		"Keep or remove any number of columns",
		"New order of the columns with arrow buttons",
		"Removes rows that have become equal, with a count",
		"Quoted commas and line breaks in cells stay intact",
		"Leading zeros and long numbers unchanged",
		"Files up to 150 MB, with a preview of the result",
	],
	howToUse: {
		name: "How to extract columns from a CSV file",
		steps: [
			{ name: "Open the file", text: "Drop a CSV, TSV or TXT file, or paste the table." },
			{ name: "Tick the columns", text: "Under Columns, choose Keep ticked columns or Remove ticked columns and tick the names." },
			{ name: "Put them in order", text: "Use the arrows under Order in the new file." },
			{ name: "Decide about rows", text: "Leave Remove repeated rows on for a list of people, turn it off for transactions." },
			{ name: "Save", text: "Press Download CSV, or Copy to paste the table elsewhere." },
		],
	},
	faqs: [
		{ question: "Which command cuts columns out of a CSV file?", answer: "For simple files, cut -d, -f2,5 file.csv prints columns 2 and 5. It splits at every comma, also inside quotes, so names like \"Lovelace, Ada\" break it." },
		{ question: "Can I pick columns from an Excel file?", answer: "Convert it with Excel to CSV first, then open the CSV here." },
		{ question: "Can I hide a column and keep it?", answer: "Use the CSV column redactor. It replaces the values with a mask or with labels and leaves the column in place." },
		{ question: "Why do two columns have the same name?", answer: "The file has them like that. Each is a separate entry here, so you can keep one and drop the other." },
		{ question: "Is the file uploaded?", answer: "No. It is read and written in your browser, which matters for lists with personal data." },
	],
	seoDescription: "Keep only the columns you need from a CSV file, or remove a few, and change their order. Quoted commas and codes such as 00501 stay whole. Up to 150 MB.",
};
