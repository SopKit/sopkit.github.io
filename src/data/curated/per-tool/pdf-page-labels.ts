import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A PDF has two kinds of page numbers. One is printed on the paper. The other is the label a reader shows in its toolbar and uses when you type a number to jump there. This tool sets the second kind.

It helps when the two disagree. In a book with 12 introductory pages, the sheet marked 1 is the 13th in the file. Someone who types 1 lands on the title page. With labels, typing 1 opens the page that has 1 printed on it.

## Two examples from our test file

With four pages, one front page and the style 1, 2, 3, the reader shows i, 1, 2, 3.

With no front pages, a first number of 101 and the prefix B-, it shows B-101 to B-104. That works for appendices, case files and drawings with sheet numbers.

After saving, the tool reads the labels back out of the new file and prints them, so you can compare before you download.

## The styles

You can choose normal digits, large or small Roman numerals, or letters. Letters go from A to Z and continue with AA, BB, CC, as the PDF format defines it. If you choose the option without a number, every page gets just the prefix.

## Which programs show them

Adobe Acrobat Reader and Firefox use page labels, normally with the real position next to it, such as 1 (2 of 4). Some simple viewers ignore them and count from 1. Nothing breaks there, they just show the plain position.

## What it leaves alone

The page itself is not touched, so no number appears on the paper. If you want to print numbers, use a page number tool. Labels that were in the file before are replaced completely; more than two ranges, for example Roman, then digits, then an appendix with letters, cannot be set here.`,
	features: [
		"Roman numerals for the front pages, digits from the first chapter",
		"Digits, Roman numerals or letters, large or small",
		"Any first number, and a prefix such as A- or Sheet",
		"Lists the finished labels so you can check them",
		"Page content, bookmarks and links do not change",
	],
	howToUse: {
		name: "How to set page labels in a PDF",
		steps: [
			{ name: "Count the front pages", text: "Look which sheet has the printed number 1. Everything before it is a front page." },
			{ name: "Fill in the numbers", text: "Type that count in the field for front pages, then choose the style and First number for the rest." },
			{ name: "Add a prefix", text: "Optional: text that stands before each number, such as App-." },
			{ name: "Apply", text: "Press Set page labels, read the list and download the file." },
		],
	},
	faqs: [
		{ question: "Why does my PDF reader say page 13 when the page says 1?", answer: "The reader counts sheets. Set 12 front pages here and the toolbar will agree with the print." },
		{ question: "Does this print page numbers on the PDF?", answer: "No. It changes only what the reader displays. Use a tool that adds page numbers for visible ones." },
		{ question: "Do links and the table of contents still work?", answer: "Yes. They point to the sheets themselves, not to the labels." },
		{ question: "How do I remove labels?", answer: "Set 0 front pages, digits, first number 1 and no prefix. The labels are then the same as the plain position." },
		{ question: "Why do I see no difference in my browser?", answer: "Its viewer may not use labels. Open the file in Firefox or Acrobat Reader to see them." },
	],
	seoDescription: "Make the page numbers in a PDF reader match the printed ones: i, ii, iii for front pages, then 1, 2, 3. Adds prefixes too. Nothing is printed on the page.",
};
