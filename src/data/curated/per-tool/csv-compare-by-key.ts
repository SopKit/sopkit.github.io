import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Compare two CSV files by a key column to see which cells changed, which rows are new and which are gone. Rows are matched by an ID, SKU or e-mail address, so it does not matter if the two exports are sorted differently or have their columns in another order.

A normal text diff works line by line. Sort one of the files again and it marks nearly everything as changed. Matching by key avoids that: row 0018 is compared with row 0018 wherever it stands.

## Two price lists

The page opens with a small product list in an old and a new version. The new file has its columns in another order and one product more. The report reads:

- Changed: the price of 0017 went from 24.50 to 26.00, and the stock of 0018 from 40 to 38.
- Added: 0020, a coat hook.
- Removed: 0019, the wall clock.

The price of 0018 was written 9.00 before and 9 after. That is the same amount, so it is not listed. Turn off Treat 9 and 9.00 as equal if the spelling itself matters.

## Choosing a good key

The key should be present in each row and occur once. Order numbers, SKUs and customer IDs are good; names and cities are not. Pick it for each file separately, because the column may be called id in one and customer_id in the other.

If a key occurs twice, its rows are paired in the order they appear and the page tells you which keys are affected. Results for those keys need a look by eye, because the first 1042 in the old file may not belong to the first 1042 in the new one. Rows without a key are treated the same way.

## Reading the report

The Changed tab has one line per cell, with the key, the column, both values and the row number in the new file, counting the heading as row 1. The Added and Removed tabs show whole rows. Each tab can be downloaded, so you can send the removed customers to one person and the new ones to another.

Columns are paired by name, ignoring capitals. A column that exists in only one file is named above the table and not compared. Renaming a heading therefore looks like one column lost and another gained; give both files the same heading if you want its values checked.

Values are compared as text unless both are numbers. 007 and 7 count as equal in a data column, but as two different keys. Dates written in two styles are reported as changes.`,
	features: [
		"Matches rows by key, whatever their order in the two files",
		"Lists each changed cell with its old and new value",
		"Shows added and removed rows separately, each with its own download",
		"Accepts a different key column and a different separator in each file",
		"Can treat 9 and 9.00 as equal and ignore capitals or spaces",
		"Warns about repeated or empty keys instead of stopping",
	],
	howToUse: {
		name: "How to compare two CSV files",
		steps: [
			{ name: "Load both versions", text: "Put the earlier export under Old file and the later one under New file." },
			{ name: "Name the key", text: "Under Match rows by, choose the column that identifies a row in each file. A column with the same name is suggested." },
			{ name: "Decide what counts", text: "Use the switches to ignore number spelling, extra spaces or capitals." },
			{ name: "Go through the tabs", text: "Read Changed, Added and Removed, and download the lists you want to keep." },
		],
	},
	faqs: [
		{ question: "Can I compare files with columns in a different order?", answer: "Yes. Columns are paired by their heading, not by position. Without headings they are paired from left to right." },
		{ question: "What if there is no single unique column?", answer: "Add one in a spreadsheet first, for example by joining the order number and the line number, and use it as the key in both files." },
		{ question: "Can one file use commas and the other semicolons?", answer: "Yes, each file is read with its own separator. If a price column uses decimal commas in one file and points in the other, 1,50 and 1.50 still count as equal." },
		{ question: "Why is every row listed as added and removed?", answer: "The keys do not match at all. Usually the wrong key column is chosen, or one export has lost its leading zeros." },
		{ question: "How big can the two files be?", answer: "Each file may be up to 150 MB. Two files with 100,000 rows each were compared in about a second in our test." },
	],
	seoDescription: "Compare two CSV files by ID, SKU or e-mail. See every changed cell with its old and new value, plus added and removed rows, and download each list.",
};
