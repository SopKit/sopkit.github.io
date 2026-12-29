import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn a JSON array into JSON Lines, with one entry on each line. BigQuery, Elasticsearch, log tools and the training files of language models want data in this form.

## Example

[{"id":1,"name":"Ada"},{"id":2,"name":"Lin"}]

becomes

{"id":1,"name":"Ada"}
{"id":2,"name":"Lin"}

There are no brackets around it and no commas between the lines. Each line is a complete JSON document.

## Why one line for each entry

A JSON array has to be read to its last bracket before a parser can be sure of it. With JSON Lines, a program takes one line, works on it and forgets it. A file of 50 GB needs no more memory than its longest line. You can also add an entry at the end without touching the rest, split the file at any line, and use grep, head and wc -l on it.

## What to keep in mind

- The input must be an array. For an object with a list inside, such as {"items":[...]}, copy only the list
- Entries need not be alike. Some targets do insist on the same keys in each line, BigQuery for one unless the schema allows gaps
- Line breaks inside a text are written as \\n, so an entry never takes two lines
- The file ends with a line break, as most readers expect

JSON Lines, JSONL and NDJSON are names for the same thing. The usual endings are .jsonl and .ndjson.`,
	features: [
		"One line per entry",
		"Keeps long numbers digit for digit",
		"Entries of any kind, not only objects",
		"Line break at the end of the file",
		"Ready for BigQuery and Elasticsearch imports",
	],
	howToUse: {
		name: "How to convert JSON to JSONL",
		steps: [
			{ name: "Paste the array", text: "It starts with [ and ends with ]." },
			{ name: "Run it", text: "Press Run JSON to JSONL." },
			{ name: "Count the lines", text: "Their number equals the number of entries." },
			{ name: "Save", text: "Download result.jsonl." },
		],
	},
	faqs: [
		{ question: "Can I open JSONL in Excel?", answer: "Not directly. Convert it to CSV first." },
		{ question: "Why does my upload say invalid JSON?", answer: "The target probably expects JSONL and got an array, or the other way round." },
		{ question: "What about Elasticsearch bulk requests?", answer: "They need an extra line with the action before each entry. Add it with a script." },
		{ question: "Are empty lines allowed?", answer: "Many readers skip them, some do not. This tool writes none." },
	],
	seoDescription: "Convert a JSON array to JSON Lines (JSONL, NDJSON) with one entry per line. Long numbers stay exact. For BigQuery, logs and training data.",
};
