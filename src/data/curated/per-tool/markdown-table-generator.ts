import type { ManualToolContent } from "../../tool-manual-content";

// Written from MarkdownTableGenerator.tsx and src/lib/text/table-grid.ts. Results were read from the running page.
// Source: github.github.com/gfm (section 4.10, tables)
export const content: ManualToolContent = {
	whatItIs: `Fill in a grid and copy the finished Markdown table for a README, an issue, a wiki or a chat that understands Markdown. You can also paste cells from Excel or Google Sheets, or load a Markdown table you already have and change it.

## From a small CSV to a table

This text, placed under Start from a table you have,

name,"note, long",price
Tea,"a|b",20

becomes these three lines:

| name | note, long | price |
| :--- | :--------- | :---- |
| Tea | a\\|b | 20 |

The comma in "note, long" is part of a name and starts no column. The | in a|b would have opened a new one, so it is written with a backslash. A line break inside a cell would end the row. It becomes <br>, which GitHub and many other programs show as a new line.

## Pasting into the middle

Copy a block of cells in a spreadsheet, click a field of the grid and paste. The block fills the table from that field to the right and downwards, and rows or columns are added if it does not fit. Pasting two rows of four cells into a table with three columns gives you a fourth one, called Column 4.

## Alignment

The button under each column name goes from left to center to right. In the Markdown, a colon marks the side: :--- is left, :---: is centred and ---: is right. Numbers are easier to compare when they stand on the right.

## Even columns or not

With Line up the columns with spaces, the table is readable as plain text too. The extra spaces do not show on the finished page. Letters such as 日本 count as two columns wide, and the vowel signs of Hindi as none, so the edges stay straight in a fixed-width font as far as the font allows. Switch it off for tables under version control: otherwise one long word changes every line of the diff.

## What Markdown tables cannot do

Tables are an extension by GitHub and not part of the original Markdown, so a strict program prints the pipes as text. Every table needs a header row. Cells cannot be merged, and a cell cannot hold a list or a block of code. For those, an HTML table is the way.`,
	features: [
		"Grid with fields for every cell, plus rows and columns on demand",
		"Accepts cells copied from Excel and Google Sheets",
		"Reads CSV and existing Markdown tables",
		"Left, centre or right for each column",
		"Escapes | and turns line breaks into <br>",
		"Lines up the columns, with a switch to turn that off",
	],
	howToUse: {
		name: "How to make a Markdown table",
		steps: [
			{ name: "Start", text: "Press Empty table, or paste data under Start from a table you have and press Put it into the table." },
			{ name: "Fill it in", text: "The first row holds the column names. The Row and Column buttons add more." },
			{ name: "Align", text: "Press the button under a column name until it says left, center or right." },
			{ name: "Copy", text: "Press Copy Markdown and paste it where you need it, with an empty line above the table." },
		],
	},
	faqs: [
		{ question: "Why does my table show as plain text on GitHub?", answer: "Usually the empty line above it is missing, or the second line with the hyphens has another number of columns than the header." },
		{ question: "How do I put a pipe character into a cell?", answer: "Write \\| in the Markdown. The grid does this for you, also inside code marks." },
		{ question: "Can I use links and bold text in cells?", answer: "Yes. Type them as Markdown, for example **new** or [site](https://example.com). They are passed through." },
		{ question: "Can I leave out the header?", answer: "GitHub's format requires one. Leave the names empty if you do not want to see any." },
		{ question: "Can I set the width of a column?", answer: "Not in Markdown. The program that shows the table decides, usually by the longest cell. Shorter texts or <br> in long cells help." },
		{ question: "What can I do where Markdown tables are not supported?", answer: "Put the lined-up version into a code block. In a fixed-width font it reads as a table anyway." },
	],
	seoDescription: "Make a Markdown table in a grid, or paste one from Excel, CSV or an old Markdown file. Set the alignment of each column. Pipes and line breaks are handled.",
};
