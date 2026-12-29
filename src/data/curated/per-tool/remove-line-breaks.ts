import type { ManualToolContent } from "../../tool-manual-content";

// Behaviour checked in tests/unit/remove-line-breaks.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Text copied from a PDF, a plain-text email or a terminal breaks at the end of every printed line. This tool joins those lines back into flowing sentences and, unless you tell it otherwise, leaves the gaps between paragraphs alone.

## Before and after

The sample on the page is six lines copied from a narrow column. The first line ends in "week-" and the second starts with "days"; an empty line separates the two paragraphs. The result is two paragraphs: "The library opens at nine on weekdays and closes at six. Members may borrow up to eight books." and "Late returns cost ten rupees a day for each book." Three line breaks went, and the split word is whole again.

Switch to Remove every break and the same text becomes one paragraph, for a form field or a spreadsheet cell that accepts a single line.

## How it tells a paragraph from a wrapped line

An empty line, or one that holds only spaces, marks a new paragraph. A single break in the middle of a block is treated as wrapping and is removed. That rule fails in two cases worth checking by eye:

- The PDF had no empty lines between paragraphs, only an indent. Everything will run together, because nothing in the copied text shows where a paragraph ended.
- The text is a list, a poem or an address, where each line was meant to end. Join only the parts you need.

## Split words and hyphens

With Rejoin words split by a hyphen on, a hyphen at the end of a line disappears if the next line starts with a small letter: "week-" and "days" become "weekdays". Before a capital or a digit the hyphen stays and only the break goes, so "COVID-" and "19" give "COVID-19". The tool has no dictionary, so a compound that happened to break at its own hyphen loses it: "well-" and "known" become "wellknown". Turn the switch off for a text full of such words.

## A space or nothing

English and most other languages need a space where the break was. Chinese and Japanese do not, and neither does a long code, key or web address that was wrapped over several lines. For those, set Replace each break with to Nothing.

Double spaces and tabs are reduced to one space along the way. If your line breaks are fine and only the empty lines bother you, use Remove Empty Lines; if you want commas between the items, use the comma separator.`,
	features: [
		"Keeps paragraphs apart, or joins the whole text into one line",
		"Mends words split by a hyphen at the end of a line",
		"Keeps the hyphen before capitals and digits, as in COVID-19",
		"Joins with a space, or with nothing for Chinese, Japanese and wrapped codes",
		"Reads Windows, Unix and old Mac line endings",
		"Counts the breaks removed and the paragraphs left",
	],
	howToUse: {
		name: "How to remove line breaks from copied text",
		steps: [
			{ name: "Pick the mode", text: "Choose Keep paragraphs for ordinary prose, or Remove every break when you need one single line." },
			{ name: "Paste the text", text: "Paste it into Text with line breaks. The result below updates as you type." },
			{ name: "Check the split words", text: "Look for compounds that lost their hyphen. If there are many, turn off Rejoin words split by a hyphen." },
			{ name: "Copy it", text: "Press Copy, or Download for a .txt file." },
		],
	},
	faqs: [
		{ question: "Why does text from a PDF have a break after every line?", answer: "A PDF stores where each piece of text sits on the page, not where sentences run on. Many readers therefore copy a break at the end of every printed line." },
		{ question: "How do I keep my paragraphs?", answer: "Use Keep paragraphs. Every place with at least one empty line stays a paragraph break; all other breaks go." },
		{ question: "Why did my whole document become one paragraph?", answer: "Either Remove every break is selected, or the copied text has no empty lines between paragraphs. Add an empty line at each paragraph start and it will be kept." },
		{ question: "Does it remove double spaces as well?", answer: "Yes. Runs of spaces and tabs inside a paragraph are reduced to one space." },
		{ question: "Can I do this in Microsoft Word?", answer: "Yes. In Find and Replace, ^p stands for a paragraph mark and ^l for a manual line break. Replacing every ^p joins the paragraphs too, so mark the real ones first." },
	],
	seoDescription: "Join broken lines from PDFs and emails into flowing text. Keep paragraphs or make one line, and mend words split by a hyphen at the line end.",
};
