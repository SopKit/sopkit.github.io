import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Convert JSON5 into plain JSON. JSON5 is the relaxed form with keys without quotation marks, single quotes, comments and hexadecimal numbers, as people write it by hand in configuration files.

## What is translated

- mode: 'browser' becomes "mode": "browser"
- 0xFF becomes 255
- .5 becomes 0.5, and +1 becomes 1
- A text continued on the next line with a backslash becomes one line
- Comments and commas at the end are dropped

Numbers are taken over digit by digit, so an ID with 20 digits is not rounded.

Infinity and NaN are allowed in JSON5 and have no counterpart in JSON. The tool stops with a message there, because null or 0 would change what the file says. Decide yourself what should stand in that place.

## Where you meet JSON5

Babel reads its configuration as JSON5, and so do Next.js for tsconfig files and a number of build tools and games. The ending is .json5, and sometimes just .json. If a file has comments but all keys are in quotation marks, it is probably JSONC. This converter reads that as well.

It is not JavaScript, though. Function calls, variables and backtick strings are refused, since JSON5 describes data and not code. For such a file, run it in Node and write the object with JSON.stringify.

The result is laid out with two spaces per level. If it should be small, send it through the minifier.`,
	features: [
		"Keys without quotes, single quotes and comments",
		"Hexadecimal numbers and .5",
		"Long numbers without rounding",
		"Refuses Infinity and NaN with a message",
		"Reads JSONC too",
	],
	howToUse: {
		name: "How to convert JSON5 to JSON",
		steps: [
			{ name: "Paste the file", text: "Put the JSON5 text into Input." },
			{ name: "Run it", text: "Press Run JSON5 to JSON." },
			{ name: "Replace special numbers", text: "If a message mentions Infinity, choose a value yourself." },
			{ name: "Save", text: "Copy the text or download result.json." },
		],
	},
	faqs: [
		{ question: "Is JSON valid JSON5?", answer: "Yes, every JSON document is JSON5 as well." },
		{ question: "Can I turn JSON into JSON5?", answer: "There is no need. A program for JSON5 reads JSON." },
		{ question: "What happens to comments?", answer: "They are lost, since JSON has no place for them." },
		{ question: "Which one should I choose for my project?", answer: "JSON for data between programs. For files that people edit, JSONC, YAML or TOML have more support than JSON5 today." },
	],
	seoDescription: "Convert JSON5 to JSON: unquoted keys, single quotes, comments, hex numbers and continued lines become valid JSON, with long numbers kept exact.",
};
