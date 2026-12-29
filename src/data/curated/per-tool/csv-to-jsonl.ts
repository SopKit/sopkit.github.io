import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Convert a CSV into JSON Lines, with one object for each row. This is the form BigQuery, Elasticsearch, Spark and the fine-tuning of language models work with.

## Example

id,name,quantity
1,Ada,12
2,Lin,8

becomes

{"id":1,"name":"Ada","quantity":12}
{"id":2,"name":"Lin","quantity":8}

The column names from the first row become keys in each line.

## Numbers or texts?

A column is written as numbers only if all its filled cells are numbers and none looks like a code. A postcode column with 00123 stays text in every row. That is important, since a target with a fixed schema refuses a column that is a number in one line and a text in the next. true and false are treated in the same way. Switch the option off, and all values are written in quotation marks.

An empty cell becomes null in a column of numbers.

## Training data

Files for fine-tuning often need a nested form, such as a list of messages with role and content. A CSV is flat, so this conversion gives you the raw rows, and a short script has to put them into the form your provider describes. Look it up there first, since the forms differ and change.

## Checking the file

The number of lines must be the number of rows without the header. In a terminal, wc -l counts them, and head -n 1 result.jsonl | jq . shows the first entry in a readable layout.`,
	features: [
		"One JSON object per row",
		"Decides on types for whole columns",
		"Codes with zeros in front stay text",
		"Finds comma, semicolon or tab",
		"Reads files and pasted tables",
	],
	howToUse: {
		name: "How to convert CSV to JSONL",
		steps: [
			{ name: "Load the table", text: "Choose a CSV file or paste the rows with column names." },
			{ name: "Decide about types", text: "Leave the option on for real numbers." },
			{ name: "Run it", text: "Press Run CSV to JSONL." },
			{ name: "Save", text: "Keep the ending .jsonl, by which most programs recognise the format." },
		],
	},
	faqs: [
		{ question: "What is the difference from CSV to JSON?", answer: "There you get one array with brackets. Here each row stands alone on its line." },
		{ question: "Are repeated column names a problem?", answer: "Yes. Keys have to be different in JSON, so the tool asks you to rename one of the two." },
		{ question: "Which ending does the file need?", answer: ".jsonl. BigQuery also accepts .json and .ndjson." },
		{ question: "Is it larger than the CSV?", answer: "Yes, because the keys are repeated in each line. Compressed with gzip, the difference is small." },
	],
	seoDescription: "Convert CSV to JSON Lines with one object per row. Types are chosen per column, so codes with leading zeros stay text. For BigQuery and training data.",
};
