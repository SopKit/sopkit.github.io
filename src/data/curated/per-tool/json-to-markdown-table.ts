import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn a JSON array of objects into a Markdown table. The answer of an API becomes a table for a README, a pull request or a wiki page.

## Example

[{"name":"Ada","language":"JavaScript","quantity":12},{"name":"Lin","language":"Python","quantity":8}]

becomes

| name | language | quantity |
| --- | --- | ---: |
| Ada | JavaScript | 12 |
| Lin | Python | 8 |

Columns with numbers only are aligned to the right.

## Which JSON fits

A list of objects with simple values gives the best table. Every key that occurs in any of them becomes a column, and missing values stay empty. A list or an object inside an entry is written into its cell as JSON, which is hard to read when it is long. Take out what you do not need before you convert.

If your data is one object with the list inside, such as {"data":[...]}, copy only the list. The JSON path tool helps to cut it out.

## Signs that would break the table

A pipe is written as \\| and a line break as <br>. Square brackets get a backslash, so [1,2] is not mistaken for the start of a link.

## Keep it short

Eight columns and thirty rows are about as much as a reader takes in. For more, put the full data in a file and only the summary in the table. It also helps to give the columns proper names: change created_at to Created in the first row of the result.`,
	features: [
		"A column for every key",
		"Numbers aligned to the right",
		"Escapes pipes and square brackets",
		"Nested values as JSON in the cell",
		"Works in GitHub, GitLab and Obsidian",
	],
	howToUse: {
		name: "How to make a Markdown table from JSON",
		steps: [
			{ name: "Paste the array", text: "A list of objects in square brackets." },
			{ name: "Run it", text: "Press Run JSON to Markdown Table." },
			{ name: "Rename the columns", text: "Edit the first line if keys are hard to read." },
			{ name: "Paste", text: "Copy the table into your document with an empty line above." },
		],
	},
	faqs: [
		{ question: "Can I choose the columns?", answer: "Not here. Remove unwanted keys from the JSON first." },
		{ question: "What if I have only one object?", answer: "Put square brackets around it. You get a table with one row." },
		{ question: "Why are the pipes not in line?", answer: "Markdown does not need that. The Markdown formatter lines them up." },
		{ question: "Can links be used in cells?", answer: "Write them in Markdown after the conversion, since square brackets from the data are escaped." },
	],
	seoDescription: "Convert a JSON array to a Markdown table for GitHub or a wiki. A column for every key, numbers on the right and pipes escaped.",
};
