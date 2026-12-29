import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn a YAML list into a CSV table. Each entry becomes a row and every key a column, so a list from a config file can be opened in a spreadsheet.

## Example

- name: Ada
  team: Design
- name: Lin
  team: Engineering

becomes

name,team
Ada,Design
Lin,Engineering

## Which YAML fits

A list of entries with simple values gives a clean table. Entries may have different keys, and gaps stay empty. A single entry without the hyphens gives one row. A list or an object inside an entry is written into its cell as JSON, for example [1] or {"b":1}.

If the list is one level down, under a key such as services:, copy only the list. Anchors and aliases, the signs & and *, are resolved first, so repeated blocks appear in full.

## Values stay as they are written

1.10 stays 1.10, and 0010 keeps its zeros. Version numbers and codes survive the trip because of that. Many converters turn 1.10 into 1.1. no stays the word no, as YAML 1.2 wants it, and is not changed into false. A date such as 2026-01-05 is taken over as text.

In the other direction, from CSV to YAML, there is a separate tool. It puts quotation marks around values that other programs might misread. A trip there and back gives the same table, apart from the order of columns if the entries have different keys.`,
	features: [
		"Columns from all keys of all entries",
		"Versions, codes and dates stay as written",
		"Resolves anchors and aliases",
		"Nested values as JSON in one cell",
		"Accepts a single entry as well",
	],
	howToUse: {
		name: "How to convert YAML to CSV",
		steps: [
			{ name: "Paste the list", text: "Its entries start with a hyphen." },
			{ name: "Run it", text: "Press Run YAML to CSV." },
			{ name: "Look for gaps", text: "Empty cells show keys that some entries do not have." },
			{ name: "Save", text: "Download result.csv and open it in a spreadsheet." },
		],
	},
	faqs: [
		{ question: "Can it convert a Kubernetes file?", answer: "You get one row with nested parts as JSON, which is of little use. The tool is made for lists." },
		{ question: "What if there are several documents with ---?", answer: "Paste one at a time." },
		{ question: "Are comments kept?", answer: "No. CSV has no place for them." },
		{ question: "Why does Excel show 1.1 where the file says 1.10?", answer: "Excel reads it as a number. Import the column as text." },
	],
	seoDescription: "Convert a YAML list to CSV with one column per key. Keeps 1.10, 0010 and dates as written, resolves anchors and leaves gaps empty.",
};
