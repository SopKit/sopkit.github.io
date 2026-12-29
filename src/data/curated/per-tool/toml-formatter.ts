import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Tidy a TOML file: one space around each equals sign, even spacing between tables, and all comments kept. The values stay exactly as they are.

## Example

# c
a=1
[x]
b   = [1,2]

becomes a file with a = 1, an empty line before [x], and b = [1,2]. The comment stays above its key, and a comment at the end of a line stays there as well.

## What it does not touch

The order of keys and tables. In TOML, the place of a key decides to which table it belongs, so a formatter that sorts can change the meaning. Lists and long texts are left in their form, over several lines or on one.

If the file has a mistake, the tool does not format it and shows the line in question. That is safer than a guess.

## In a project

For a single file, this page is quicker than an installation. If several people work on one, let a program do it each time: taplo is a formatter for TOML with rules you can set, and it has a plugin for VS Code. For a pyproject.toml alone, there is pyproject-fmt, which also sorts the entries as Python projects usually have them.

Commit the formatting on its own, without other changes. Otherwise nobody sees the one version number you changed among fifty lines with new spaces.`,
	features: [
		"Even spacing around equals signs",
		"Empty line between tables",
		"Comments stay in place",
		"Order and values are not changed",
		"Stops at a mistake and shows it",
	],
	howToUse: {
		name: "How to format TOML",
		steps: [
			{ name: "Paste the file", text: "For example your Cargo.toml." },
			{ name: "Run it", text: "Press Run TOML Formatter." },
			{ name: "Compare", text: "Check that comments stand where you expect them." },
			{ name: "Save", text: "Copy the text or download formatted.toml." },
		],
	},
	faqs: [
		{ question: "Can it sort my dependencies?", answer: "No, the order stays." },
		{ question: "Does it line up the equals signs?", answer: "No. Each gets one space on both sides." },
		{ question: "Will my numbers change?", answer: "No. 1_000 and 0xff stay in the way they are written." },
		{ question: "Are empty lines removed?", answer: "Several in a row become one." },
	],
	seoDescription: "Format TOML files with even spacing and one empty line between tables. Comments, order and values stay unchanged. For Cargo.toml and pyproject.toml.",
};
