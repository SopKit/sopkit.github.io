import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn nested JSON into a flat list of paths and values. {"project":{"name":"SopKit"}} becomes "project.name": "SopKit". Spreadsheets, environment files and translation files need this form.

## Two ways to write a path

Dot paths are the usual one: project.name, project.tags[0]. If a key contains a dot itself, it is put in brackets with quotation marks, ["a.b"].c, so the path stays clear. Many simple tools write a.b.c for both cases, and the way back is lost.

JSON Pointers follow a standard, RFC 6901: /project/tags/0. They suit programs that read or change JSON by path, such as JSON Patch.

## Where a flat form helps

- Compare two configurations line by line
- Search for the place of a value: find it, and the path stands before it
- Hand texts of an app to a translator, one line for each
- Fill a table with one column per path

Empty lists and empty objects stay as [] and {}, because they have no inner values. They would vanish otherwise, and the original could not be rebuilt.

Lists make long results. A list of 1,000 orders with 20 fields gives 20,000 paths. For such data, a table is better: the JSON to CSV converter writes one row for each order.

## The way back

The unflatten tool rebuilds the nested form from both kinds of path. Long numbers are kept digit for digit in both directions.`,
	features: [
		"Dot paths or JSON Pointers",
		"Clear paths for keys that contain dots",
		"Keeps empty lists and objects",
		"Long numbers stay exact",
		"Can be turned back without loss",
	],
	howToUse: {
		name: "How to flatten JSON",
		steps: [
			{ name: "Paste the document", text: "An object or a list." },
			{ name: "Choose the path format", text: "Dot paths for reading, JSON Pointers for programs." },
			{ name: "Run it", text: "Press Run JSON Flatten." },
			{ name: "Use the result", text: "Copy it or save flat.json." },
		],
	},
	faqs: [
		{ question: "What do the numbers in brackets mean?", answer: "The position in a list, counted from 0." },
		{ question: "Can I use underscores in place of dots?", answer: "Not directly. Replace them afterwards, but the way back is then unclear for keys with underscores." },
		{ question: "How do I do it in Python?", answer: "pandas has json_normalize, which flattens objects but not lists." },
		{ question: "Is the order kept?", answer: "Yes, paths appear in the order of the document." },
	],
	seoDescription: "Flatten nested JSON into dot paths or JSON Pointers with one value each. Keys with dots, empty lists and long numbers are kept without loss.",
};
