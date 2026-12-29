import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Put empty pages into a PDF at the start, at the end, before or after a certain page, or after every page.

## Why people add blank pages

- A chapter should begin on a right-hand page in a double-sided print, so the odd chapter before it needs an empty back.
- A one-sided document goes through a double-sided printer, and the backs should stay white. After every page does that.
- Slides need a sheet for notes next to each one.
- A form or a certificate needs a cover sheet or a page for the signature.

## The right size

By default, a blank page copies the size of the page next to it as you see it. With a file of four pages stored at 0, 90, 180 and 270 degrees, After every page gave four upright A4 and four wide A4 pages, in pairs that match. If the neighbor was cropped, the blank page has the cropped size, too. You can also choose a fixed paper, for example an A4 sheet in a file of small receipts.

## Counting

The page number you enter is the position in the file, starting at 1 for the first sheet. It is not the number printed in the corner, which may start later. Before a page and After a page both use it.

If you need blanks in several places, for example after pages 4 and 11, start with the later one. The earlier positions then do not shift while you work.

Printed page numbers and a printed table of contents are not updated, because they are ordinary text. Real bookmarks and links still lead to the correct pages.`,
	features: [
		"Five places: start, end, before, after, or after every page",
		"Up to 200 blank pages at each place",
		"Size taken from the neighboring page, or a fixed paper size",
		"Matches turned and cropped neighbors",
		"Existing pages, links and bookmarks stay as they are",
	],
	howToUse: {
		name: "How to insert a blank page into a PDF",
		steps: [
			{ name: "Select the PDF", text: "Drop it into the file box." },
			{ name: "Choose the place", text: "Set Where. For Before a page or After a page, also type the page number." },
			{ name: "Set number and size", text: "Enter how many pages you want and, if needed, another paper size." },
			{ name: "Insert", text: "Press Add blank pages and save the new file." },
		],
	},
	faqs: [
		{ question: "How do I print only on the front with a duplex printer?", answer: "Choose After every page. Every second page is then empty and lands on the back of the sheet." },
		{ question: "Is the new page really empty?", answer: "Yes, it has no text, no picture and no color. It prints white." },
		{ question: "Can I write on the blank page afterwards?", answer: "Yes. Open the new file in the PDF editor and type on it, or draw on it with the annotator." },
		{ question: "Can I add lined or squared paper?", answer: "No, only empty pages. Make the lined page as its own PDF and merge it in." },
		{ question: "How do I remove blank pages again?", answer: "Open the file in the page organizer or the page remover, mark the empty pages and delete them." },
	],
	seoDescription: "Insert blank pages into a PDF at the start, the end, around a given page or after every page. The new page matches the size of the one next to it.",
};
