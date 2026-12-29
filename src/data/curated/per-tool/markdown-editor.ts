import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Write Markdown and see the finished page, or its HTML code, change as you type. The preview follows GitHub's rules, including tables, task lists and strikethrough. Your text can leave as a .md file, as HTML code or as a complete web page.

## Two views of the same text

Preview shows what a reader will see. HTML code shows what a website will receive. Copy HTML gives only the part inside the body, which is what a blog editor wants. With Copy a complete page switched on, you get a full document with a title and a language, which opens on its own in a browser.

## Two switches that change the result

Standard Markdown joins lines: a single line break in the source becomes a space. Chat programs and GitHub comments behave differently and keep each break. Keep single line breaks switches to that behaviour, so check it if your lines run together.

Add ids to headings gives every heading an anchor. "## Getting started" receives the id getting-started, and a link to #getting-started jumps there. Repeated headings get a number at the end, as on GitHub.

## Pictures from the web

Pictures with a web address are not loaded until you allow it with Load pictures from the web. Each picture would tell its server that you opened the document. The code itself is not changed by this switch. It affects the preview only.

## A short reminder of the syntax

- "# Title" to "###### Title" for six levels of headings
- "**bold**", "_italic_", "~~struck out~~" and "\`code\`"
- "- item" for a list, "1. item" for a numbered one, "- [ ] task" for a box
- "> quote" for a quotation
- a line of three backticks before and after a block of code

HTML inside Markdown is allowed by the standard, and scripts in it are removed for safety. If a table does not appear, look at its second line. It needs at least one hyphen for each column.`,
	features: [
		"Live preview beside the source",
		"GitHub style tables, task lists, strikethrough and automatic links",
		"HTML of the body or of a complete page",
		"Optional ids for headings",
		"Remote pictures stay unloaded until you allow them",
		"Saves .md and .html files",
	],
	howToUse: {
		name: "How to write and export Markdown",
		steps: [
			{ name: "Write or open", text: "Type into Markdown source, or open a .md file." },
			{ name: "Check the page", text: "Open the Preview tab." },
			{ name: "Set the details", text: "Choose line breaks, heading ids and whether you need a complete page." },
			{ name: "Export", text: "Press Copy HTML, Download .html or Download .md." },
		],
	},
	faqs: [
		{ question: "Is my text saved?", answer: "The draft stays in this browser until you clear it, and nowhere else. Download the .md file if it matters, because clearing the browser data removes the draft." },
		{ question: "Which Markdown is this?", answer: "GitHub Flavored Markdown, which is CommonMark plus tables, task lists, strikethrough and links without brackets." },
		{ question: "Can I make a PDF?", answer: "Yes, with the Markdown to PDF tool, which takes the same text." },
		{ question: "Why is my line break ignored?", answer: "Markdown joins single line breaks. End the line with two spaces, leave an empty line, or switch on Keep single line breaks." },
		{ question: "Does it support formulas or diagrams?", answer: "No. A formula between dollar signs is shown as typed, and a Mermaid block is shown as code." },
	],
	seoDescription: "Write Markdown with a live preview and take it away as .md, HTML code or a full page. GitHub tables, task lists, heading ids and line break options.",
};
