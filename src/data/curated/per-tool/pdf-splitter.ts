import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Splitting turns one PDF into several. You decide where the cuts go, and the tool writes one file for each part, plus a ZIP with all of them.

## Three ways to split

- Page ranges: type the parts yourself, for example 1-10, 11-25, 26-. A range that ends with a dash runs to the last page. Under Result you choose between one file for each range and one file with all these pages.
- Every few pages: type how many pages each file should have. Suits a pile of statements or tests that all have the same length.
- Single pages: every page becomes a PDF of its own.

## Two runs with a 30-page file

With "1-10, 11-25, 26-" we got three files: thirty-pages-01-10.pdf, thirty-pages-11-25.pdf and thirty-pages-26-30.pdf. The names hold the page numbers, with zeros in front, so a file manager lists them in the right order.

With 7 pages per file we got five. Four of them had 7 pages, and the last had the 2 that were left over. The size of the last part is worth a look before you split a batch: if it is not what you expect, a page is missing or there is one too many.

A range such as 28-40 is refused, with a note that the document has only 30 pages. It would be easy to cut it off silently at 30, but then a typing mistake would go unnoticed.

## Each part holds only its own pages

When a page is copied out of a PDF, links and bookmarks can drag other pages along unseen. The part then looks right, but still carries text from the rest. That is awkward if you split payslips or exam papers and send each part to someone else. We remove links to pages that are not in the part, and search the saved files for a secret word from the other pages to be sure that it is not there.

Text stays searchable and pictures are not compressed again. Bookmarks and form fields go with their pages. If the original was digitally signed, the parts are not: a signature covers the whole file only.

## Large files

All the work is done in the memory of your device. Hundreds of pages are no problem on a computer. On a phone, split a big scan into a few parts rather than into single pages.`,
	features: [
		"Splits by ranges, by a fixed number of pages, or into single pages",
		"Ranges can also be saved together in one file",
		"Page numbers in the file names, so the parts sort properly",
		"One ZIP for all parts, or single downloads",
		"No hidden leftovers of other pages in a part",
		"Refuses ranges that go past the end instead of guessing",
	],
	howToUse: {
		name: "How to split a PDF",
		steps: [
			{ name: "Open the PDF", text: "Drop the file. The number of pages is shown next to its name." },
			{ name: "Choose the way", text: "Use the Page ranges, Every few pages or Single pages tab." },
			{ name: "Split", text: "Press Split PDF. The parts are listed with their page numbers." },
			{ name: "Download", text: "Save single parts, or press Download all as ZIP." },
		],
	},
	faqs: [
		{ question: "How do I split a PDF in half?", answer: "Divide the number of pages by two and type the result in Every few pages. For 30 pages that is 15." },
		{ question: "How do I get just pages 5 to 9?", answer: "Type 5-9 under Page ranges. You get one file with five pages." },
		{ question: "Can I split by file size or by bookmarks?", answer: "No, only by pages. For an upload limit, compress the file first and split it if that is not enough." },
		{ question: "Can the same page be in two parts?", answer: "Yes. Ranges may overlap, for example 1-5, 5-9." },
		{ question: "Will the quality get worse?", answer: "No. Pages are copied as they are." },
		{ question: "Why can my locked PDF not be split?", answer: "Its owner limited changes, or it needs a password. Make an unlocked copy first, with the password you have." },
	],
	seoDescription: "Split a PDF by page ranges, every few pages, or into single pages. Download the parts one by one or as a ZIP. No hidden pages are left in the parts.",
};
