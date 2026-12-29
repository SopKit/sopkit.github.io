import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This tool puts each page of a PDF on a new paper size and scales the content to fit. The common case is a US Letter document that has to be printed on A4, or an A4 handout that should become an A5 booklet page.

## What scaling does to the text

The page is made larger or smaller as a whole, so letters change with it. For a Letter page with 12-point text we got:

- A4 without a margin: 11.7 points
- A4 with a margin of 36 points: 10.3 points
- A5: 8.2 points

Letter is wider than A4 and also shorter. The content therefore fills the width, and a little white space is left at the top and bottom. Nothing is stretched, and nothing is cut off.

## Choosing the settings

Auto keeps wide pages wide and upright pages upright, which is right for most files. Portrait or Landscape forces one direction, and a page of the other kind then becomes small in the middle of the sheet. The margin is in points; 72 points are one inch, and 28 are about one centimetre.

Leave the page field empty to change them all. If you list only some pages, the rest keep their old size.

## What is kept

Text stays text and links still work, at their new place. Bookmarks lead to the same pages. Form fields and comments are drawn into the page first, because they would otherwise stay behind at their old positions. After that you cannot fill in the form any more, so complete it before you resize.

Pages that were stored sideways come out upright, with no hidden rotation. Parts outside an earlier crop stay invisible.

## Resizing the page or the file?

This changes the paper size, not the megabytes. If a website says your upload is too large, you need a compressor. If you only want more white space without shrinking the text, add margins instead.`,
	features: [
		"New paper size with the whole page scaled to fit",
		"Direction can follow each page or be fixed",
		"Extra margin in points",
		"Links move along with the content and stay clickable",
		"Mixed page sizes in one file become the same size",
	],
	howToUse: {
		name: "How to change the page size of a PDF",
		steps: [
			{ name: "Add the PDF", text: "Drop the file into the first box." },
			{ name: "Select the paper", text: "Choose A4, Letter or another size under Paper size, and leave Orientation on Auto." },
			{ name: "Add a margin if needed", text: "Type points in Margin. 0 uses the full sheet." },
			{ name: "Resize and check", text: "Press Resize pages, download the file ending in -resized and look at one page at 100 percent." },
		],
	},
	faqs: [
		{ question: "How do I convert Letter to A4 without losing the edges?", answer: "Choose A4 with a margin of 0. The content shrinks by about 3 percent, and all of it stays on the page." },
		{ question: "Can I go from A4 to A3?", answer: "Yes. The content becomes about 41 percent larger. Text stays sharp, but photos may look soft." },
		{ question: "Why is there white space at the top and bottom?", answer: "The old and the new paper have different proportions. Filling the sheet completely would mean stretching or cutting the page." },
		{ question: "Will printing with Fit to page do the same?", answer: "For one print, yes. Resize the file when someone else prints it, or when a print shop asks for a certain size." },
		{ question: "Can I still fill in the form after resizing?", answer: "No. The answers are printed onto the page. Fill in the form first." },
	],
	seoDescription: "Change PDF pages to A4, Letter, A5, A3 or Legal. Content is scaled to fit, never cut or stretched, and links keep working. Form fields become fixed.",
};
