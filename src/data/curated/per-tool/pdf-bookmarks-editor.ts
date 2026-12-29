import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Bookmarks are the clickable outline at the side of a PDF reader. This page adds them to a PDF that has none, or lets you correct, reorder and delete the ones it has. You write them as plain lines, so a whole book can be done with copy and paste.

## How to write a line

One line is one bookmark: the title, a vertical bar, the page number. Two spaces at the start make it a sub-item of the line above.

- Introduction | 1
- Chapter 1 | 3
- First steps | 4, with two spaces in front
- Chapter 2 | 9

A web address instead of a page number makes a bookmark that opens a website.

## Pasting a printed table of contents

Copy the contents page out of the PDF and paste it. Lines such as Waves . . . . . 14 are understood as they are, dots included. The numbers in a book usually start after the preface, so page 1 may be the 13th sheet. Type 12 in Add to every page number and all targets move together. If a line would lead past the last page, the line number and the wrong page are shown right away.

## Four pages, five lines

We gave a four-page report five lines: a cover, a part with one sub-item, the Hindi title समाप्त and a web link. Another PDF library read back the same outline, with the sub-item in its place and every page correct. The file was also set to open with the outline visible, which is what the switch below the text box does. Phone readers often ignore that wish and keep the outline in a menu.

## When the file already has bookmarks

They are loaded into the text box as soon as you open the PDF. Edit them there. What you save replaces the old list completely. Every new bookmark jumps to the top of its page, so if an old one led to a paragraph in the middle of a page, that detail is lost.

## No bookmarks from headings

The tool does not search for chapter titles by itself. If you still have the Word file, use heading styles there and export the PDF with bookmarks: that is quicker than typing them.`,
	features: [
		"Loads the bookmarks a PDF already has, ready to edit",
		"Any number of levels through simple indentation",
		"Reads a contents page pasted from the document",
		"Shifts all page numbers at once for books with a preface",
		"Titles in any script, and links to websites",
		"Shows where each line leads before you save",
	],
	howToUse: {
		name: "How to add bookmarks to a PDF",
		steps: [
			{ name: "Open the PDF", text: "Drop the file. Existing bookmarks appear in the text box." },
			{ name: "Write the lines", text: "Type or paste one bookmark per line, with the page number after a vertical bar or a row of dots." },
			{ name: "Correct the numbers", text: "If the printed numbers start later in the file, fill in Add to every page number." },
			{ name: "Check", text: "Open the Check list under the text box and look at the page of each title." },
			{ name: "Save", text: "Press Save bookmarks and download the PDF." },
		],
	},
	faqs: [
		{ question: "How do I delete all bookmarks?", answer: "Empty the text box and save. The result says that all bookmarks were removed." },
		{ question: "What is the difference between bookmarks and a table of contents?", answer: "A table of contents is printed on a page. Bookmarks are a clickable list beside the pages and do not appear on paper." },
		{ question: "Can I make a sub-item under a sub-item?", answer: "Yes. Add two more spaces for each level. A line can only be one level deeper than the line above it." },
		{ question: "Why does the tool say a line is indented too far?", answer: "It starts with more spaces than the line above allows. Take away two spaces, or add the missing parent." },
		{ question: "Can I use the same bookmarks for another edition?", answer: "Yes. Copy the text, open the other PDF, paste it, and shift the page numbers if needed." },
	],
	seoDescription: "Add, edit or delete PDF bookmarks as simple lines: title, then page. Paste a table of contents, shift all page numbers at once and check each target.",
};
