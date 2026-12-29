import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Give a Markdown file one style: hyphens for lists, underscores for italic, even tables and one empty line between blocks. The page looks the same afterwards. Only the source gets tidy.

## Before and after

"* Faster search" becomes "- Faster search", "*export*" becomes "_export_", and a table typed as |-|-| gets columns that line up:

| Version | Date        |
| ------- | ----------- |
| 2.1     | 30 December |

The tool uses Prettier, which many projects run on their documentation as well. If your repository already uses it, the result here is the same as in your editor with standard settings.

## What it leaves alone

- Your line breaks. Long lines are not wrapped and short ones not joined
- Headings underlined with === or --- stay in that form
- HTML inside the file
- The block with settings at the top between two lines of ---, apart from its YAML layout
- Code inside fences, except for languages Prettier knows from the web

## Why bother?

Changes become readable. If one person writes * and another -, every edit of a list shows more changed lines than there are. A fixed style ends that. Tables gain most, since a wide cell pushes the others out of line, and repairing that by hand is tedious.

Do the first formatting of an old file in a commit of its own. It touches nearly every line.

One thing to look at after the run: a list that was indented by one space only. Markdown readers disagree about it, and the formatter has to choose one reading.`,
	features: [
		"One style for lists, emphasis, tables and empty lines",
		"Aligns the columns of tables",
		"Same result as Prettier in an editor",
		"Keeps your line breaks",
		"Does not change how the page is displayed",
	],
	howToUse: {
		name: "How to format Markdown",
		steps: [
			{ name: "Paste the file", text: "Put the whole text into Input." },
			{ name: "Run it", text: "Press Run Markdown Formatter." },
			{ name: "Compare", text: "Look at lists inside lists, where mistakes are most likely." },
			{ name: "Save", text: "Copy the text or download formatted.md." },
		],
	},
	faqs: [
		{ question: "Why are asterisks changed to underscores?", answer: "Prettier uses _ for italic and ** for bold, so the two are easy to tell apart." },
		{ question: "Does it number my lists again?", answer: "A list that uses 1. for each entry stays that way. Otherwise the numbers count up." },
		{ question: "Will it fix broken links?", answer: "No. It does not open addresses." },
		{ question: "Can it wrap lines at 80 characters?", answer: "Not here. Prettier offers this in a project with the setting proseWrap." },
	],
	seoDescription: "Format Markdown in one style: list marks, emphasis, aligned tables and empty lines. Uses Prettier, keeps your line breaks and the look of the page.",
};
