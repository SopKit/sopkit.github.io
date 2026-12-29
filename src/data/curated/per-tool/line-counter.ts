import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Count the lines of a text or a program: all of them, those with content, and how many are different. The longest line and the kind of line end are shown too.

## The figures

- Lines counts everything. A line break at the very end does not add an empty line, as in wc -l and most editors
- Lines with text leaves out the empty ones
- Different lines shows how many repeats there are. 500 lines and 480 different ones mean 20 repeats
- Longest line names its number and length. Many style guides for code allow 80, 100 or 120 characters
- Line endings says whether the file is from Windows (CRLF) or from Linux and macOS (LF), or mixed, which causes trouble in scripts

## Lines on the page are something else

A long paragraph takes six rows on your screen and is one line, because it has one line break. For poems, lyrics and code, the count is what you expect. If a teacher asks for "20 lines" in a document, the rows count, and they depend on the font. Word shows them under Review, Word Count.

## Lines of code

The count includes comments. It measures how much there is to read and not how much work was done. For a whole project, programs such as cloc or tokei count by language and separate code, comments and empty lines.`,
	features: [
		"All lines, lines with text and empty ones",
		"Number of different lines",
		"Longest line with its number",
		"Windows, Unix or mixed line ends",
		"Average length",
	],
	howToUse: {
		name: "How to count lines",
		steps: [
			{ name: "Paste the text", text: "Or a list, or code." },
			{ name: "Press Count lines", text: "The figures appear below." },
			{ name: "Look at the ends", text: "Mixed line endings should be made uniform." },
			{ name: "Go on", text: "Remove repeats or empty lines with the tools for that." },
		],
	},
	faqs: [
		{ question: "How do I count lines in a terminal?", answer: "wc -l file.txt, or grep -c . file.txt for lines with content." },
		{ question: "Why does my editor show one line more?", answer: "It shows the empty place behind the last line break." },
		{ question: "Are spaces counted as text?", answer: "No. A line with only spaces counts as empty." },
		{ question: "Can I count the lines of a file?", answer: "Open it, select everything with Ctrl and A, and paste." },
	],
	seoDescription: "Count lines in a text or code: all, with content, empty and different ones, plus the longest line and Windows or Unix line endings.",
};
