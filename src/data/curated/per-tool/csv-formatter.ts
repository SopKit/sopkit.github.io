import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Write a CSV again with clean quotation marks, trimmed cells and the line ends you need. The data stays the same, only its spelling in the file changes.

## When a file needs this

Some imports are strict. One wants every cell in quotation marks, another chokes on them. One expects the line ends of Windows, a script on Linux those of Unix. After a round of edits by hand, a file often has all kinds mixed. The formatter reads it as a table and writes it out by one rule.

## The settings

Quotation marks. Only where needed puts them around cells with a separator, a line break or a quotation mark, and leaves the rest bare. That gives the smallest file. Around every cell is what some bank and shop systems ask for.

Line ends. LF for Linux, macOS and most programming languages, CRLF for older Windows software. RFC 4180 describes CRLF, and nearly every program reads both.

UTF-8 for Excel. Excel on Windows takes a CSV without a mark for an old Windows character set and shows Ã© instead of é. The mark, three bytes at the start of the file, prevents that. Leave it off for programs: some of them read it as part of the first column name.

Trim spaces around cells turns " Ada " into Ada. Switch it off if spaces have a meaning, for instance in a column with passwords.

## Example

The row 2,"Lin","Oslo, Norway" becomes 2,Lin,"Oslo, Norway". Lin needs no marks, and the city needs them for its comma.`,
	features: [
		"Quotation marks where needed, or everywhere",
		"Line ends for Unix or Windows",
		"Optional UTF-8 mark for Excel",
		"Trims spaces around cells",
		"Keeps the separator of your file",
	],
	howToUse: {
		name: "How to format a CSV",
		steps: [
			{ name: "Open the file", text: "Or paste the rows." },
			{ name: "Read what the target asks for", text: "Its help page usually names quotation marks and line ends." },
			{ name: "Choose the settings", text: "Leave them as they are if nothing is said." },
			{ name: "Run it", text: "Press Run CSV Formatter and save formatted.csv." },
		],
	},
	faqs: [
		{ question: "Does it change numbers or dates?", answer: "No. All cells are treated as text." },
		{ question: "How is a quotation mark inside a cell written?", answer: "Doubled, so likes \"tea\" becomes \"likes \"\"tea\"\"\"." },
		{ question: "Can I change commas to semicolons here?", answer: "Use the delimiter converter for that." },
		{ question: "Why does my file look the same as before?", answer: "It was clean already. Differences in line ends and in the UTF-8 mark cannot be seen in the text." },
	],
	seoDescription: "Format a CSV with consistent quotation marks, trimmed cells, LF or CRLF line ends and an optional UTF-8 mark for Excel. The data stays unchanged.",
};
