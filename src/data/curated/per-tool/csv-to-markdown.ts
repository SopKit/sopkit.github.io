import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn a CSV into a Markdown table for a README, a GitHub issue, a wiki or a note. Number columns are aligned to the right, and signs that would break the table are taken care of.

## Example

id,name,quantity
1,Ada,12
2,Lin,8

becomes

| id | name | quantity |
| ---: | --- | ---: |
| 1 | Ada | 12 |
| 2 | Lin | 8 |

The colon after the dashes means right-aligned. Digits then stand below each other, which makes amounts easy to compare. Switch the option off if you want the plain form.

## Signs with a meaning

A pipe inside a cell would open a new column, so it is written as \\|. Markdown tables know no line breaks, so a break inside a cell becomes <br>, which GitHub, GitLab and most other viewers display as a new line.

## How big a table may be

Markdown tables are for reading. Wide ones get a scroll bar on GitHub, and past a hundred rows nobody reads on. For more, attach the CSV itself: GitHub displays .csv files in a repository as a table with a search box.

Tables are an extension and not part of the first Markdown. GitHub, GitLab, Obsidian, Notion and most static site generators support them. Reddit does too. Where a program shows the pipes as text, put the table into a code block.

The columns in the source are not lined up with spaces. If you want that as well, run the result through the Markdown formatter.`,
	features: [
		"Right-aligned number columns",
		"Escapes pipes and keeps line breaks as <br>",
		"Finds comma, semicolon or tab by itself",
		"The first row becomes the table head",
		"Reads files and pasted cells",
	],
	howToUse: {
		name: "How to convert CSV to a Markdown table",
		steps: [
			{ name: "Add the data", text: "Open a CSV or paste cells copied from a spreadsheet." },
			{ name: "Choose the alignment", text: "Leave number columns on the right, or switch it off." },
			{ name: "Run it", text: "Press Run CSV to Markdown." },
			{ name: "Paste", text: "Copy the table into your file with an empty line above it." },
		],
	},
	faqs: [
		{ question: "Why is my table shown as plain text?", answer: "Most often the empty line above it is missing." },
		{ question: "Can cells contain links or bold text?", answer: "Yes. Markdown inside a cell is left as it is." },
		{ question: "Can I merge cells?", answer: "No. Markdown has no such thing. Use an HTML table for it." },
		{ question: "How do I turn a Markdown table back into CSV?", answer: "There is no tool for this here. Paste the displayed table into a spreadsheet and save that as CSV." },
	],
	seoDescription: "Convert CSV to a Markdown table for GitHub, GitLab or Obsidian. Number columns are right-aligned, pipes escaped and line breaks kept.",
};
