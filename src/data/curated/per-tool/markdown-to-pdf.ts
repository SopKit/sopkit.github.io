import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Markdown is easy to write and awkward to hand in. A teacher, a client or a printer wants pages. Here you type or open Markdown, see it laid out as you write, and save it as a PDF through the print window of your browser.

## Why the print window?

Many converters make a picture of the text and wrap it in a PDF. You cannot search such a file, and it looks blurred when you zoom in. The browser itself writes real text, breaks long documents into pages, and knows every script your computer can show. So the button here prepares a clean page with nothing on it but your document and opens the print window. Choose Save as PDF as the printer. On a phone the same choice is in the print or share menu.

Under More settings in that window you can turn off headers and footers. Otherwise the browser may add the date and an address at the edge of each page.

## What is understood

- Headings, bold, italics, quotes and rules.
- Numbered and bulleted lists, also one inside another.
- Links, code in a line, and blocks of code.
- Tables with columns set to the left or right.

The page opens with a sample of 69 words: release notes with a heading, a list with a second level, and a table of plans and prices. Press the button with that text first to see how your browser handles it, then paste your own.

## Page setup

Paper size, margins and text size are set on the page, not in the print window. Start with A4, normal margins and 11 points for a report. Take 10 points for long code lines and 12 for a text that will be read on paper.

Two things often surprise people. A single line break does not start a new line in Markdown; switch on the option to keep line breaks if you write that way. And pictures linked from the web are left out until you allow them, since loading them would tell the other site that you opened the document.

Your source can be saved as a .md file as well. Keep it: changing the Markdown and printing again is much easier than editing a PDF.`,
	features: [
		"Live preview of the finished document",
		"Real, searchable text in the PDF, in any script",
		"Paper size, margins and text size to choose",
		"Tables, nested lists and code blocks",
		"Opens .md and .txt files up to 5 MB",
		"Web pictures stay off until you allow them",
	],
	howToUse: {
		name: "How to turn Markdown into a PDF",
		steps: [
			{ name: "Add the text", text: "Type in the Markdown source box, or drop a .md file below it." },
			{ name: "Set the page", text: "Choose Paper size, Margins and Text size." },
			{ name: "Print", text: "Press Print or save as PDF. In the print window, choose Save as PDF as the printer." },
			{ name: "Save the source", text: "Use Download .md to keep the text for later changes." },
		],
	},
	faqs: [
		{ question: "Why is there no direct download?", answer: "The PDF writer of the browser keeps the text real and handles all languages. A page cannot start it without showing the print window." },
		{ question: "How do I remove the date and address from the edge?", answer: "Turn off Headers and footers in the print window. In Safari, look for Print headers and footers." },
		{ question: "How do I start a new page?", answer: "Markdown has no sign for that. Print the parts one by one and join them with a PDF merger." },
		{ question: "Does it support GitHub tables?", answer: "Yes, with the row of dashes under the heading. Colons in that row set the side the column is aligned to." },
		{ question: "Why is my picture missing?", answer: "It is linked from a website. Switch on the option to load pictures from the web, and check the address." },
	],
	seoDescription: "Write or open Markdown, see it as a page, and save it as a PDF with real, searchable text. Choose paper size, margins and text size. Tables included.",
};
