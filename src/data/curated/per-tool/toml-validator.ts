import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Check a TOML file before a program reads it. The message shows the faulty line with an arrow, for example a key that is set twice in pyproject.toml or Cargo.toml.

## Mistakes that happen most often

- A key set twice, or a table such as [project] opened a second time. TOML forbids both
- A text without quotation marks: name = SopKit. Only numbers, true, false and dates may stand alone
- A quotation mark that does not close at the end of the line
- A Windows path in double quotes: "C:\\temp". The \\t is read as a tab. Write 'C:\\temp' in single quotes or double the backslash
- true with a capital letter, as in Python
- A list that mixes brackets, or a missing comma in it

A comma after the last entry of a list is allowed. In an inline table such as { a = 1, } it is allowed only since TOML 1.1. This check accepts it, and older programs refuse it.

## Order matters

Everything below [tool.black] belongs to that table until the next heading. If you add a key for the whole file at the end, it lands in the last table. Such a file is valid and still wrong. The validator cannot know that. Convert the file to JSON to see which key belongs where.

## What a valid file does not say

The check covers the form of the file. Whether pip knows a key, or whether a version exists, is another question. A misspelled dependancies is perfectly good TOML.`,
	features: [
		"Checks the complete syntax of TOML",
		"Shows the line and marks the place",
		"Finds repeated keys and tables",
		"Works for pyproject.toml, Cargo.toml and others",
		"Files stay on your device",
	],
	howToUse: {
		name: "How to validate TOML",
		steps: [
			{ name: "Paste the file", text: "The whole of it, since tables depend on each other." },
			{ name: "Run it", text: "Press Run TOML Validator." },
			{ name: "Go to the arrow", text: "The mistake is there or just before it." },
			{ name: "Repeat", text: "Only the first mistake is shown at a time." },
		],
	},
	faqs: [
		{ question: "What does TOML stand for?", answer: "Tom's Obvious Minimal Language, after its author Tom Preston-Werner." },
		{ question: "Is an .ini file valid TOML?", answer: "Rarely, because INI files leave out the quotation marks." },
		{ question: "Does the indentation matter?", answer: "No. In TOML it is only for the eye." },
		{ question: "Which line is wrong if the message names the next one?", answer: "Often the one before, when a quotation mark or a bracket was left open." },
	],
	seoDescription: "Validate TOML files such as pyproject.toml and Cargo.toml. The faulty line is shown with a mark, including repeated keys and open quotes.",
};
