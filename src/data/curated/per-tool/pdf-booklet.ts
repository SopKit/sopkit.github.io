import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This booklet maker rearranges a PDF so that you can print it two pages to a sheet side, fold the stack once and read it like a small book. Choose the PDF and the paper in your printer, press Make booklet, and print the new file on both sides.

The rearranging is called imposition. In a folded stack the first page shares its side of the sheet with the last one, so pages printed in normal order would come out scrambled.

## What 9 pages turn into

A sheet of paper carries four booklet pages, so 9 pages need 3 sheets and leave 3 places empty. From an A4 file with 9 pages the tool made this, where a dash is a blank:

- Sheet 1, outside: – and 1. Inside: 2 and –
- Sheet 2, outside: – and 3. Inside: 4 and 9
- Sheet 3, outside: 8 and 5. Inside: 6 and 7

The message with the download says the same in short: 9 pages on 3 sheets of A4 landscape, 6 printed sides, 3 blank pages at the end. The blanks end up on the back cover and just inside it. If you want a back cover, add blank pages before your last page until the total is a multiple of four.

## Printing it

- Print at 100% or "Actual size". "Fit to page" shrinks the pages a second time.
- Turn on two-sided printing and choose "Flip on short edge". With the long edge, every second side comes out upside down.
- Switch off the printer's own booklet option, because the pages are already in booklet order.
- Without a two-sided printer, print the odd sides first, turn the stack over, and print the even sides. Try it with one sheet to learn how your printer feeds paper.

Then keep the sheets in order, fold them together and staple through the fold.

## Size, margins and shape

Two pages stand side by side on a landscape sheet, so A4 paper gives an A5 booklet, about 71% of the original size. Text set at 12 pt will look like 8 pt. Print on A3 to keep A4 pages at nearly full size. Letter, Legal and A5 paper can be chosen too.

Margin is the white border around the sheet and Center gap the space on both sides of the fold, both in points (72 pt is one inch). Pages of different shapes are scaled to fit and centered, and pages that are stored sideways are turned upright first.

## When it is the wrong tool

Everything goes into one folded stack. In a thick stack the inner sheets stick out at the edge, so a book of several hundred pages is better printed as separate booklets of 16 to 32 pages: extract those pages first and impose each part by itself. For handouts with two or more slides on a page, in normal reading order, use an N-up tool.

Filled-in form fields and comments are printed into the pages. Clickable links and bookmarks are lost, since the result is meant for paper.`,
	features: [
		"Puts pages in saddle-stitch order for one folded and stapled stack",
		"A4, Letter, A3, A5 or Legal paper in the printer",
		"Adds the blank pages that are needed to reach a multiple of four",
		"Right-to-left order for Arabic, Hebrew and Urdu booklets",
		"Adjustable outer margin and center gap",
		"Tells you the number of sheets and blank pages before you print",
	],
	howToUse: {
		name: "How to print a PDF as a booklet",
		steps: [
			{ name: "Choose the PDF", text: "Drop the file on the PDF file area. The pages should be in normal reading order." },
			{ name: "Set the paper", text: "Under Paper in the printer, pick the sheet you will load. Change Reading direction only for right-to-left scripts." },
			{ name: "Create the file", text: "Press Make booklet, read how many sheets are needed and download the PDF." },
			{ name: "Print and fold", text: "Print two-sided at 100%, flipping on the short edge. Fold the stack in the middle and staple the fold." },
		],
	},
	faqs: [
		{ question: "Why does my booklet need blank pages?", answer: "Each folded sheet has four pages. If your PDF is not a multiple of four, the empty places are filled with blanks at the end." },
		{ question: "Should I flip on the long edge or the short edge?", answer: "The short edge. The sheets are landscape, so flipping on the long edge would print the back upside down." },
		{ question: "How do I make an A5 booklet from an A4 PDF?", answer: "Choose A4 as the paper in the printer. Each A4 sheet is folded in half, and the finished booklet is A5." },
		{ question: "Can I make a booklet without a duplex printer?", answer: "Yes. Print the odd-numbered sides, put the stack back in the tray turned over, then print the even-numbered sides. Test with one sheet first." },
		{ question: "How do I print a booklet for a right-to-left language?", answer: "Set Reading direction to Right to left. The first page is then placed on the left half of the outer sheet, so the booklet opens from the other side." },
		{ question: "Will the text stay sharp?", answer: "Yes. The original pages are placed on the sheets without being turned into pictures, so text and drawings print at the full quality of your printer." },
	],
	seoDescription: "Turn a PDF into a print-ready booklet: pages in fold order, two per side, on A4, Letter or A3 paper, with the blank pages and sheets counted.",
};
