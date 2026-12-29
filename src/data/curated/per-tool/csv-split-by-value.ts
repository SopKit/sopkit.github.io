import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Split one CSV into several files, one for each value in a column: a file per region, per customer or per month. Every file starts with the same column names, and all of them come in a single ZIP.

The page begins with five orders split by region. North and north are the same region written twice, so they share North.csv with two rows. South.csv has two rows as well. One order has no region and goes to empty.csv. Five rows in, five rows out: no row is lost because its cell is blank.

## Which column to choose

Look at the number of files before you download. A column like country gives a handful. A column of order numbers gives one file per row, which is rarely what anyone wants. At most 65,000 files fit in one ZIP here, and the page asks you to pick another column beyond that.

To split by month, the file needs a column that holds only the month. A full date such as 2026-03-04 makes one file per day. Add the month column in a spreadsheet first.

This tool does not cut a file into equal parts of, say, 10,000 rows. It groups by content only.

## How the files are named

The name is the value itself, so São Paulo becomes São Paulo.csv and भारत becomes भारत.csv. Characters that Windows forbids in file names, such as / : ? and *, are replaced with a hyphen. Names Windows reserves for devices, like CON or NUL, get "value-" in front. When two values lead to the same name, as with a/b and a:b, the second file ends in -2. The table beside each name shows the original value.

## Spelling variants

- With Ignore upper and lower case on, North, NORTH and north land in one file, named after the first spelling found.
- Ignore extra spaces does the same for a stray blank at the end of a cell.
- Real differences such as St. Louis and Saint Louis stay apart. They are easy to find in the list of values, which is a good reason to read it before sending files out.

The cells are not altered in either case. Inside North.csv, one row still says north.

## Sending the parts on

Each row in the list has its own button if you need only one or two files. The parts keep the separator of the original, so semicolon files open correctly in Excel versions that expect them. If you split customer data to share it, open one of the parts first: columns with internal notes are copied along like all others.`,
	features: [
		"Creates one CSV per value and repeats the heading row in each",
		"Downloads everything as a ZIP or a single part on its own",
		"Groups spelling variants that differ only in capitals or spaces",
		"Collects rows with a blank cell in a separate file",
		"Makes file names that work on Windows and keeps accents and non-Latin letters",
		"Shows the number of files and rows before you download",
	],
	howToUse: {
		name: "How to split a CSV by column value",
		steps: [
			{ name: "Open the CSV", text: "Drop the file under Table to split, or paste its rows." },
			{ name: "Choose the column", text: "Set One file per value of to the column that decides where a row belongs." },
			{ name: "Check the list", text: "Under Files, read the values and row counts. Two spellings of one name show up here." },
			{ name: "Download", text: "Press Download all as ZIP, or the button beside a single file." },
		],
	},
	faqs: [
		{ question: "How do I split a CSV into files by customer?", answer: "Choose the customer ID as the column. IDs are safer than names, since two customers can share a name." },
		{ question: "Do the split files keep the header?", answer: "Yes, every part starts with the column names. If your file has none, turn off First row holds the column names and the parts contain data only." },
		{ question: "Can I split by two columns?", answer: "Not directly. Join the two values into one new column in a spreadsheet, for example region-year, and split by that." },
		{ question: "In what order do the rows appear?", answer: "In the order of the original file. Parts are listed by the first appearance of their value." },
		{ question: "Why do I get more files than I expected?", answer: "Usually because of spelling variants or because the column holds full dates or numbers. The Value column of the list shows what was treated as different." },
	],
	seoDescription: "Split a CSV into one file per value of a column, such as region or customer. Headers are repeated, blank cells are kept, and all parts come as a ZIP.",
};
