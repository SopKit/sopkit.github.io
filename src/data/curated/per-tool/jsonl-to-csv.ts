import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn JSON Lines into a table. Each line becomes a row, and every key that occurs anywhere becomes a column, so the data opens in Excel or Google Sheets.

## Example

{"id":1,"name":"Ada"}
{"id":2,"name":"Lin"}

becomes

id,name
1,Ada
2,Lin

## Lines that differ

Logs rarely have the same keys in each line. The tool collects all keys first. A line without a key gets an empty cell there, and nothing is lost because the first line happened to be short.

Objects and lists inside an entry are written into one cell as JSON: {"b":1} or [1,2]. If you want them as columns of their own, flatten the data first, or use the JSON to CSV converter, which has options for this.

## Numbers in Excel

An ID with 20 digits is complete in the CSV. Excel shows only 15 digits of a number and turns the rest into zeros when it opens the file. Import the file through Data, From Text/CSV and set such columns to Text. The same goes for codes with zeros in front.

A line that is no valid JSON stops the run, and its number is shown. Empty lines are skipped.

For a quick look at a log, this is often faster than writing a query: convert, open, filter by the column level or status. Times such as 2026-12-30T09:15:00Z stay as text, and a spreadsheet can still sort them, because the form puts the year first.`,
	features: [
		"Columns from all keys of all lines",
		"Empty cells where a key is missing",
		"Nested values as JSON in one cell",
		"Names the line with a fault",
		"Long numbers in full",
	],
	howToUse: {
		name: "How to convert JSONL to CSV",
		steps: [
			{ name: "Paste the lines", text: "One entry on each." },
			{ name: "Run it", text: "Press Run JSONL to CSV." },
			{ name: "Check the columns", text: "A misspelled key shows up as a column with few entries." },
			{ name: "Open it", text: "Save result.csv and import it into your spreadsheet." },
		],
	},
	faqs: [
		{ question: "In which order are the columns?", answer: "In the order in which the keys first occur." },
		{ question: "Does it work with NDJSON?", answer: "Yes, it is the same format." },
		{ question: "Can I leave out columns?", answer: "Run the result through the CSV column extractor." },
		{ question: "Is null shown as a word?", answer: "The cell stays empty." },
	],
	seoDescription: "Convert JSONL or NDJSON to CSV with one column for every key. Missing values stay empty, nested data goes into one cell and long IDs stay exact.",
};
