import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Clean text that was copied from a PDF, a web page or a chat. In one pass the tool trims every line, shortens rows of spaces, removes empty lines and invisible characters, and turns curly quotes into plain ones.

## What a pass does

The sample is a list with extra spaces, two empty lines, a hidden zero-width space behind "Milk" and curly quotes. 45 characters become 38 and nine lines become five. You see that count below the result, so nothing disappears without a trace.

Each step has its own switch:

- Trim lines and shorten runs of spaces also catches tabs and no-break spaces
- Remove empty lines closes the gaps
- Remove repeated lines keeps the first one. Milk and milk count as different
- Plain keyboard characters: “ ” become ", ’ becomes ', … becomes three dots, a short dash one hyphen and a long dash two
- Remove HTML tags keeps the words between them
- Order of lines sorts from A to Z or from Z to A at the end

## When not to use all of them

In code and in poems, spaces at the start of a line matter, so switch off the first option. In a finished article, curly quotes are correct typography and should stay. If a text goes into a program, a CSV file or a form, plain characters are the safe choice.

Lines broken in the middle of a sentence are another matter. A PDF gives them, and this tool leaves them alone, because it cannot tell a broken line from a short one. There is a separate tool that joins lines.`,
	features: [
		"Removes extra spaces, empty lines and invisible characters in one pass",
		"Curly quotes and long dashes to plain characters",
		"Can drop repeated lines and HTML tags",
		"Sorts the lines if you want",
		"Shows how many characters and lines went away",
	],
	howToUse: {
		name: "How to clean a text",
		steps: [
			{ name: "Paste it", text: "Put it into Text to clean." },
			{ name: "Choose the steps", text: "Switch off what your text needs, for example the trimming for code." },
			{ name: "Press Clean text", text: "The clean version and the count appear below." },
			{ name: "Copy it", text: "Take the text or save clean.txt." },
		],
	},
	faqs: [
		{ question: "What are the invisible characters?", answer: "Mostly zero-width spaces and joiners that websites insert for line breaks. They make searches and passwords fail." },
		{ question: "Will it break emoji?", answer: "No. The joiners inside an emoji such as a family are kept." },
		{ question: "Can it remove line breaks in the middle of sentences?", answer: "No, use the tool for removing line breaks." },
		{ question: "Does sorting follow the alphabet of my language?", answer: "Yes, accents are placed next to their plain letter, and numbers are sorted by value." },
	],
	seoDescription: "Clean pasted text in one pass: extra spaces, empty and repeated lines, invisible characters, curly quotes and HTML tags. Shows what was removed.",
};
