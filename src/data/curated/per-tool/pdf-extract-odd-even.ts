import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Pick a PDF and save only its odd pages (1, 3, 5), only its even pages (2, 4, 6), or both sets as two separate files. Odd and even go by position in the file: the first page is always 1, even if a different number is printed on it.

From a 9-page file you get 5 odd pages (1, 3, 5, 7, 9) and 4 even pages (2, 4, 6, 8). The page list is shown next to each download, so you can check it before opening anything.

## Printing on both sides by hand

This is the usual reason for splitting a document this way. If your printer has no two-sided mode:

- Choose Both, as two files, and switch on "Even pages last to first".
- Print the odd file.
- Put the printed stack back in the tray so that the blank sides will be printed.
- Print the even file, which now runs 8, 6, 4, 2.

Whether you need the reversed order depends on the printer. If printed sheets land face up, page 9 lies on top and the backs must start at the end. If they land face down in the right order, leave the switch off. Two sheets are enough to find out.

Look out for an odd number of pages. The last sheet of our 9-page file has no back, so take it off the stack before printing the reversed even pages. Otherwise page 8 is printed behind page 9 and every back is one sheet off.

## Separating scans

A stack fed through a scanner that captures both sides often has a blank back after every page. If every back is empty, saving the odd pages removes them all in one step. For the opposite job, putting a file of fronts and a file of backs together, use Merge Front & Back Scans.

## What stays the same

Pages are copied, not redrawn. Text can be selected, pictures keep their quality and sideways pages stay turned as they were. Your original file is not changed. Bookmarks are not carried over, links to pages that were left out no longer lead anywhere, and form fields in the copy can be read but not filled in.`,
	features: [
		"Saves odd pages, even pages or both sets in one run",
		"Can reverse the even pages for printing the backs by hand",
		"Lists the page numbers that went into each file",
		"Keeps text, picture quality and page rotation",
		"Names the files so that odd, even and reversed cannot be mixed up",
	],
	howToUse: {
		name: "How to split odd and even PDF pages",
		steps: [
			{ name: "Choose the PDF", text: "Drop it on the PDF file area." },
			{ name: "Say which pages", text: "Under Pages to save, pick odd, even or both. Switch on the reversed order only if you print the backs by hand." },
			{ name: "Extract", text: "Press Extract pages, compare the page list with what you expect, and download the file or files." },
		],
	},
	faqs: [
		{ question: "How do I print only odd pages of a PDF?", answer: "Many print dialogs have an odd-pages setting. If yours does not, save the odd pages here and print that file." },
		{ question: "Does odd or even follow the printed page numbers?", answer: "No, it follows the position in the file. If the document starts with an unnumbered cover, the page printed as 1 is the second page and counts as even." },
		{ question: "How do I delete every second page?", answer: "Save the odd pages. The result is the document without pages 2, 4, 6 and so on." },
		{ question: "Can I put the two halves back together?", answer: "Yes, with Merge Front & Back Scans, which takes one page from each file in turn. It can also turn a reversed set of backs around." },
		{ question: "What happens with a one-page PDF?", answer: "The odd set contains that page. There is no even page, so asking for one gives a message and no file." },
	],
	seoDescription: "Extract the odd or even pages of a PDF, or both as two files. Even pages can be saved in reverse for printing the backs without duplex.",
};
