import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Make spaces, tabs, line ends and invisible characters visible. If two texts look the same and a program says they differ, the reason is nearly always here.

## The marks

- · is a normal space, → a tab, ↵ a line end
- ⍽ is a no-break space, which comes from websites and Word
- [ZWSP], [ZWJ] and similar marks stand for characters without any width
- Others are shown with their number, such as [U+202E], which turns the direction of writing around

Below the text, each kind is listed with its count and the line where it first occurs. The number of lines that end in a space or a tab is given as well.

## Typical finds

A password from a mail does not work: there is a space at the end. A formula in Excel does not find a name: "Asha" was followed by a no-break space, which TRIM does not remove. A Python file fails with "inconsistent use of tabs and spaces": some lines begin with → and others with ···. A YAML file is refused: it contains a tab.

[U+202E] deserves special care. It can make a file name look harmless and hide its real ending, or show code in another order than a compiler reads it.

## Removing them

This page only shows. The text cleaner removes invisible characters and extra spaces, and find and replace takes out a single kind.

The joiner [ZWJ] belongs to many emoji and to some Indian scripts. Do not delete it there, or a family emoji falls apart into single people.`,
	features: [
		"Marks for spaces, tabs and line ends",
		"Finds no-break and zero-width characters",
		"Shows characters that change the writing direction",
		"Count and first line for each kind",
		"Counts lines with spaces at the end",
	],
	howToUse: {
		name: "How to see hidden characters",
		steps: [
			{ name: "Paste the text", text: "Copy it exactly from the source, and do not type it again." },
			{ name: "Press Show hidden characters", text: "The marks appear in the text." },
			{ name: "Read the list", text: "Look for anything apart from space, tab and line end." },
			{ name: "Clean it", text: "Use the text cleaner if you want to remove them." },
		],
	},
	faqs: [
		{ question: "How do I see them in Word?", answer: "Press Ctrl, Shift and 8, or click the ¶ sign." },
		{ question: "And in VS Code?", answer: "View, Appearance, Render Whitespace. Unusual invisible characters are marked by themselves." },
		{ question: "Where do zero-width spaces come from?", answer: "From websites, which use them to allow a line break in long words, and from chat programs." },
		{ question: "Can I copy the text with the marks?", answer: "Yes, for example to show somebody the problem." },
	],
	seoDescription: "Show hidden characters in a text: spaces, tabs, line ends, no-break spaces and zero-width characters, with their count and line number.",
};
