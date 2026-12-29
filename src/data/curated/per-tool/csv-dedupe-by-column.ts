import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `To remove duplicate rows from a CSV by one column, open the file, tick that column and download the result. Two rows count as duplicates when the ticked cells match, whatever the other columns say, and you choose whether the first or the last of them stays.

## Why the column matters

Few exports contain rows that are identical from end to end. An order list repeats customers with a new order number each time, so comparing whole rows finds nothing. Compare the e-mail address alone and you get one row per customer. Tick two columns, such as name and postcode, and both have to match.

## The example on this page

The sample table has six orders and is compared by e-mail:

- 0101 asha@example.com
- 0102 ben@example.com
- 0103 Asha@Example.com with a space at the end
- 0104 and 0105, both without an address
- 0106 ben@example.com

Two rows go: 0103 and 0106. The third row is caught because capitals and extra spaces are ignored. Turn those two switches off and only 0106 is removed. Set Row to keep to The last one and 0101 and 0102 are removed instead, which is what you want when later rows are newer.

Orders 0104 and 0105 stay. Two blank cells do not mean the same customer, so rows with nothing to compare are kept unless you turn that off.

## Check before you delete

Open the Removed tab. It holds each row that was taken out and can be downloaded as a file of its own. If a row in there is worth keeping, one more ticked column usually separates it.

## What happens to the rest of the data

Cells are treated as text and written back unchanged, so 007 stays 007 and a 20-digit account number keeps every digit. Rows keep their order. The separator, line endings and byte order mark of your file are kept too, which means a semicolon file for a German Excel is still a semicolon file afterwards.

Only spaces and capitals are smoothed over. Smith and Smyth, or +91 98765 43210 and 9876543210, are different values here. There is no fuzzy matching.`,
	features: [
		"Compares one column or any combination of columns",
		"Keeps the first or the last row of each group",
		"Can ignore capitals and extra spaces while leaving the cells themselves untouched",
		"Keeps rows whose compared cells are blank, unless told otherwise",
		"Shows the removed rows in their own tab, ready to download",
		"Reads commas, semicolons, tabs and pipes, with quoted line breaks",
	],
	howToUse: {
		name: "How to remove duplicate rows by column",
		steps: [
			{ name: "Load the table", text: "Drop a CSV file or paste the rows. The line below says how many rows and columns were read." },
			{ name: "Tick the columns", text: "Under What counts as a duplicate, tick the column that identifies a record, such as email or id." },
			{ name: "Choose the survivor", text: "Set Row to keep to The first one or The last one, and adjust the switches for capitals, spaces and empty cells." },
			{ name: "Review and save", text: "Compare the Kept and Removed tabs, then press Download CSV on the one you need." },
		],
	},
	faqs: [
		{ question: "How do I remove duplicates based on two columns?", answer: "Tick both. A row is removed only if an earlier or later row has the same values in both columns." },
		{ question: "Can I keep the newest row instead of the first?", answer: "Choose The last one if the file runs from old to new. If it is not in date order, sort it by date first." },
		{ question: "How do I find rows that are complete duplicates?", answer: "Tick every column. Then only rows that agree in all cells are removed." },
		{ question: "Why were two rows that look the same not matched?", answer: "Look for spelling variants, accents or punctuation in the compared cells. Only differences in capitals and spaces are ignored, and only while their switches are on." },
		{ question: "How large can the file be?", answer: "Up to 150 MB. A test file with 100,000 rows opened in about two seconds on a computer, and the table shows only the first 50 rows to stay quick." },
	],
	seoDescription: "Remove duplicate CSV rows by comparing only the columns you choose. Keep the first or the last match, review what was removed and download the clean file.",
};
