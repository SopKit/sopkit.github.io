import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Join the lines of a JSONL or NDJSON file into one JSON array. After that you can open it in a viewer, load it with JSON.parse or send it to an API that wants a list.

## Example

{"id":1,"name":"Ada"}
{"id":2,"name":"Lin"}

becomes a list with two objects, laid out with two spaces per level.

## Broken lines

If one line is not valid JSON, the tool stops and says which: "Line 2: Quoted object key expected". Typical causes are

- The last line of a log that was cut off while the program was still writing
- A line with a plain message between JSON lines, such as "Server started"
- One entry laid out over several lines, which is JSON but not JSONL

Remove such lines and try again. Skipping them without a word would hide missing data from you. Empty lines are no problem and are passed over.

## Large files

The point of JSONL is that a file can be larger than the memory. As one array, everything has to be in memory at once. For some ten thousand lines that is fine. If you only want to look at a big log, take a part of it: head -n 1000 file.jsonl > part.jsonl.

On the command line, jq -s . file.jsonl does the same as this tool, apart from one point: older versions of jq round numbers with more than 17 digits. Here they are kept.`,
	features: [
		"One array from any number of lines",
		"Names the line with a fault",
		"Skips empty lines",
		"Keeps long IDs exact",
		"Clean layout with two spaces",
	],
	howToUse: {
		name: "How to convert JSONL to JSON",
		steps: [
			{ name: "Paste the lines", text: "One JSON document on each." },
			{ name: "Run it", text: "Press Run JSONL to JSON." },
			{ name: "Correct a line", text: "If one is named, repair or remove it." },
			{ name: "Save", text: "Download result.json." },
		],
	},
	faqs: [
		{ question: "What is the difference between JSONL and NDJSON?", answer: "Only the name. Both have one JSON value per line." },
		{ question: "Can the lines have different keys?", answer: "Yes. They are taken over as they are." },
		{ question: "Can I get a table from it?", answer: "Use JSONL to CSV." },
		{ question: "How do I make the result smaller?", answer: "Send it through the JSON minifier." },
	],
	seoDescription: "Convert JSONL or NDJSON to a JSON array. A broken line is named by its number, empty lines are skipped and long IDs stay exact.",
};
