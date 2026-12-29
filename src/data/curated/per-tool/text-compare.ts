import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Put two versions of a text next to each other and see what changed: new lines, missing lines, and the exact words that differ inside a line. Both texts are compared in this tab, so contracts and code stay on your computer.

## A small example

First version:

- Total: 1,250 rupees
- Due on 5 May
- Thank you

Second version: the total is 1,520 rupees, and there is a fourth line, Paid. The answer is "1 changed, 1 added and 0 removed lines. 2 lines are equal." In the first line only 250 and 520 are marked. Swapped digits like these are easy to miss when you read, and that is the best reason to let a program do it.

## How lines are matched

The tool first looks for the longest run of lines that both texts share, as version control programs do. What is left over is a removal on the left or an addition on the right. Where a removed line and an added line are similar enough, they are shown as one changed line with the differing words marked. If they have little in common, you see two separate lines.

A paragraph that moved to another place is therefore reported twice: gone here, new there. No line comparison can tell a move from a deletion plus an insertion.

## Making it calmer

Texts copied from a PDF or an email often differ in ways that do not matter. Four switches deal with that:

- Ignore capital letters treats Total and total as the same.
- Ignore extra spaces drops double spaces and spaces at the ends.
- Ignore blank lines skips empty lines on both sides.
- Mark single letters shows the changed letters of a word and not the whole word. It suits spelling corrections.

For long texts, Show only the changes folds the equal parts away.

## Side by side or one column

Side by side is easier on a wide screen. One column puts old and new under each other, which fits a phone. Copy as patch gives the result in the unified diff format that the patch command and most code tools read.

Formatting is outside its reach. Bold type, colours or a changed font in a Word file are not part of plain text. Two PDFs can be compared with the PDF comparison tool, which also looks at the pages as pictures.`,
	features: [
		"Marks the changed words, or single letters if you prefer",
		"Side by side view and a one-column view for phones",
		"Can ignore capitals, extra spaces and blank lines",
		"Opens two text files at once, or takes pasted text",
		"Exports the changes as a unified diff",
	],
	howToUse: {
		name: "How to compare two texts",
		steps: [
			{ name: "Fill both boxes", text: "Paste the older version into First text and the newer one into Second text. Swap sides exchanges them." },
			{ name: "Leave out what does not matter", text: "Switch on Ignore capital letters, Ignore extra spaces or Ignore blank lines if such differences are noise." },
			{ name: "Read the differences", text: "Minus marks a line that is only in the first text, plus a line that is only in the second." },
			{ name: "Keep a record", text: "Press Copy as patch or Download .diff." },
		],
	},
	faqs: [
		{ question: "Can I compare two Word documents?", answer: "Copy the text of each document and paste it here. The wording is compared, the formatting is not. Word itself has Review, Compare for a comparison with formatting." },
		{ question: "Why is a line marked when it looks the same?", answer: "Usually because of something you cannot see: a space at the end, a tab, or a curly quote in place of a straight one. Try Ignore extra spaces." },
		{ question: "Does it check for plagiarism?", answer: "No. It compares the two texts you give it and does not search the web." },
		{ question: "How large can the texts be?", answer: "Files up to 10 MB open. If two long texts have almost nothing in common, the comparison is cut short after a moment and the result says that it is rough." },
		{ question: "What does the .diff file do?", answer: "It holds only the changes with a few lines around them. Developers send such files for review or apply them with the patch command." },
	],
	seoDescription: "Compare two texts and see added, removed and changed lines with the exact words marked. Ignore spaces or capitals, and save the result as a diff.",
};
