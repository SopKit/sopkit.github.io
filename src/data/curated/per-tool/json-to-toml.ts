import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Convert JSON to TOML, the format of Cargo.toml, pyproject.toml and many command line tools. Objects become tables with a heading in square brackets.

## Example

{"project":{"name":"SopKit","local":true}} becomes

[project]
name = "SopKit"
local = true

A list of objects becomes a list of tables, each under its own [[heading]].

## Order can change

In TOML, simple keys have to stand before the first table. Otherwise they would belong to it. If your JSON has a simple key after an object, it moves to the top. The data is the same.

## What does not fit

- null. TOML has no empty value. Leave the key out, which most programs read as "not set"
- A list or a single value at the top level. A TOML file is always a table, so give the list a name first
- Whole numbers beyond 9007199254740991, which are refused here and not rounded. Write them as text

Dates arrive as texts in quotation marks, because JSON does not say that they are dates. If the program wants a real TOML date, remove the quotation marks around 2026-01-05 by hand.

## Afterwards

A converted file has no comments, and those are the main reason for using TOML. Add a line above each setting that says why it has its value. Then check the file with the program that reads it, since names of keys often differ between formats: maxConnections in JSON is max-connections in many TOML files.`,
	features: [
		"Objects as tables, lists of objects as [[tables]]",
		"Simple keys first, so the meaning stays",
		"Clear message for null and top-level lists",
		"Refuses numbers it would have to round",
		"Result ready to save as .toml",
	],
	howToUse: {
		name: "How to convert JSON to TOML",
		steps: [
			{ name: "Paste the object", text: "It starts with a curly bracket." },
			{ name: "Run it", text: "Press Run JSON to TOML." },
			{ name: "Correct dates", text: "Remove the quotation marks where a real date is wanted." },
			{ name: "Save", text: "Download result.toml and add comments." },
		],
	},
	faqs: [
		{ question: "Why must null be removed?", answer: "The authors of TOML left it out on purpose. A missing key says the same." },
		{ question: "Can it write inline tables?", answer: "No, it writes normal tables." },
		{ question: "Is TOML better than YAML?", answer: "It is stricter, so there are fewer surprises. For deep nesting, YAML is shorter." },
		{ question: "Are the keys sorted?", answer: "No. They keep their order, except that simple keys come before tables." },
	],
	seoDescription: "Convert JSON to TOML with tables and lists of tables. Simple keys move to the top, and null or oversized numbers get a clear message.",
};
