import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Markdown is plain text with a few signs for structure: # for a heading, - for a list, bars for a table. This tool writes a PDF in that form, ready for a notes app, a Git repository, a wiki or a prompt for a language model.

## What you get from a price list

Here is a part of a real run. The PDF had a table with thin lines; two of the cells were empty.

- | Item | Code | Qty | Unit price |
- | Notebook A5 | 007 | 12 | 45.00 |
- | Pen, blue | 0412 |  | 10.50 |
- | Desk lamp | 1190 | 3 | 1,250.00 |

Columns of numbers get a sign that sets them to the right. The empty quantity of the pen stays empty, and article number 007 keeps its zeros.

## From lines back to paragraphs

A PDF knows only lines, each at its place. If you copy them, every line ends with a break and words are cut in two at the margin. Here the lines of a paragraph are joined again, and a word that was hyphenated at the end of a line is put together. Bold and italic words keep their asterisks, and links become [text](address).

Characters that Markdown would take for a sign are protected with a backslash, but only where it matters. A name like file_name_v2 or a price like 45.00 stays readable.

## Marks between the pages

Choose under Between pages what should happen where a page ends. Nothing gives one flowing text. A line (---) draws a rule. A comment with the page number is invisible when the text is shown, but lets you or a program find the page again, which helps when you quote a source.

## Limits worth knowing

- Pictures, footnote links and formulas are not carried over. Formulas usually come out as scattered letters.
- Merged table cells do not exist in Markdown. They are filled once and the rest stays empty.
- Some PDFs printed from a browser lack the letter codes for parts of Hindi and other Indian scripts. Those spots show as a question mark in a diamond, and a note above the result counts them.`,
	features: [
		"Headings, lists, bold, italic, links and tables",
		"Joins broken lines and hyphenated words",
		"Escapes only the characters that need it",
		"Page marks as a line or as a hidden comment",
		"Copy button and .md file",
		"Works on a range of pages",
	],
	howToUse: {
		name: "How to turn a PDF into Markdown",
		steps: [
			{ name: "Add the PDF", text: "Choose the file. Type the pages you want in Pages, or leave the box empty." },
			{ name: "Decide about page marks", text: "Under Between pages, choose nothing, a line, or a comment with the page number." },
			{ name: "Convert", text: "Press Convert to Markdown and read through the text that appears." },
			{ name: "Take it with you", text: "Press Copy, or download the .md file." },
		],
	},
	faqs: [
		{ question: "Which kind of Markdown is it?", answer: "The common form with tables, as on GitHub, in Obsidian, Notion and most editors. A program without support for tables shows the bars as text." },
		{ question: "Is it good for feeding an AI chat?", answer: "Yes. Headings and tables survive, and it uses fewer characters than HTML. Remove names and private numbers first if you send it to an online service." },
		{ question: "A normal line became a heading. Why?", answer: "It was larger or bolder than the text around it. Delete the # signs in front of it." },
		{ question: "Does it work with two columns?", answer: "Yes. The left column is read to the end before the right one, also when a title runs across both." },
		{ question: "Can it read scanned pages?", answer: "No, it needs text in the file. A message tells you when a page holds only pictures." },
	],
	seoDescription: "Convert PDF to Markdown with headings, lists, links and tables. Joins broken lines, keeps empty table cells and can mark where each page starts.",
};
