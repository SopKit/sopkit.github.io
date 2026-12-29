import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Some scanners and copiers put the last page first. This tool turns the whole order around: the last page becomes page 1, and page 1 becomes the last. There is nothing to set. Choose the file, press the button and download the copy.

## When you need it

- A stack was fed face up, so the scan runs from back to front.
- Your printer drops sheets face up, and the finished pile is always in the wrong order. Print a reversed copy and the pile is right.
- A diary, log or set of slides should show the newest page first.
- You scanned the backs of double-sided sheets as a second stack. The pile was turned over, so its pages run backwards. Reverse that file before you mix the two.

## The double-sided case, step by step

Say you have ten sheets, printed on both sides, and a scanner that reads one side at a time. The first pass gives pages 1, 3, 5 up to 19. You turn the pile over and scan again. Now you get 20, 18, 16 down to 2. Reverse the second file and it runs 2, 4, 6 up to 20. Then a tool that interleaves two PDFs takes one page from each in turn, and the document reads 1, 2, 3 to 20.

## What happens to the rest

We reversed a 30-page document. The download was called thirty-reversed.pdf, it had the same 7.9 KB as before, and page 30 came first. The pages themselves are not drawn again, so text stays sharp and searchable. Links between pages and bookmarks still lead to the page they named, wherever it is now.

Page numbers that are printed on the sheets do not change. After reversing, the first sheet still says 30. Add new numbers afterwards if you want them to count up.

To reverse only part of a file, or to move single pages, use the page organizer, where you can drag them. A digitally signed document loses its valid signature, as with every change to a PDF.`,
	features: [
		"Turns the page order around in one step, with nothing to set",
		"Links and bookmarks still lead to the right pages",
		"Page quality and file size stay the same",
		"Helps with back-to-front scans and printers that stack face up",
		"Clear message if the PDF is locked or damaged",
	],
	howToUse: {
		name: "How to reverse the page order of a PDF",
		steps: [
			{ name: "Choose the PDF", text: "Drop the file or click to browse." },
			{ name: "Run it", text: "Press Run Reverse Pages." },
			{ name: "Save the copy", text: "Download the file that ends in -reversed.pdf and check its first page." },
		],
	},
	faqs: [
		{ question: "How do I print a PDF from last page to first?", answer: "Many print windows have a \"Reverse pages\" option. If yours has none, print the reversed copy from here." },
		{ question: "Can I reverse only pages 5 to 10?", answer: "Not here; the whole file is turned around. In the page organizer you can move single pages." },
		{ question: "Does it turn pages upside down?", answer: "No. Only the order changes. Use the rotation tool if pages also stand on their heads." },
		{ question: "Will bookmarks still work?", answer: "Yes. A bookmark is tied to its page, not to the number, so it follows the page to its new place." },
		{ question: "Can I undo it?", answer: "Reverse the copy once more and you have the old order again." },
	],
	seoDescription: "Reverse the page order of a PDF so the last page comes first. Fixes back-to-front scans and printer piles, and keeps text, links and bookmarks.",
};
