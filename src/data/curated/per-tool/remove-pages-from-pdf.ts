import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Mark the pages you do not want, press Delete pages, and you get a new PDF without them. The original file on your disk is not touched, so a wrong click costs nothing.

## Two ways to mark pages

Every page is shown as a small picture. Click a picture to mark it and click again to change your mind. In a long file it is quicker to type: "2, 5-7, 29-" marks page 2, pages 5 to 7, and page 29 up to the last one. The pictures and the box always show the same choice, so you can type a range first and then rescue one page of it with a click.

We tried exactly that line on a 30-page document. The result said "6 pages deleted, 24 pages left", and the file came out as thirty-pages-deleted.pdf.

## Deleted should mean gone

Some PDF programs only take a page out of the page list. Its text and pictures stay inside the file, and anyone who opens it with the right software can read them. This happens most often when a page that stays has a link or a bookmark to a page that goes. Here the links and bookmarks to a deleted page are removed as well, and nothing of the page is written to the new file. We check this with a test document that holds a secret word on the deleted page: the word must not appear anywhere in the saved bytes.

One thing to look at yourself: the title and author of the document are kept. If those give something away, clear them in a metadata editor.

## What stays the same

- Text on the remaining pages can still be selected, and pictures are not compressed again.
- Bookmarks and links that point to remaining pages still work.
- Form fields on remaining pages can still be filled in.
- Page numbers printed on the paper do not change. If page 2 is deleted, the sheet that says "3" still says "3".

A PDF needs at least one page, so marking all of them is refused. A digital signature on the document will no longer be valid afterwards, because the file has changed.`,
	features: [
		"Marks pages by clicking their picture or by typing ranges such as 5-7 or 29-",
		"Leaves nothing of a deleted page in the saved file",
		"Keeps bookmarks, links and form fields that belong to the remaining pages",
		"Does not recompress pictures or turn text into images",
		"Says how many pages were deleted and how many are left",
	],
	howToUse: {
		name: "How to delete pages from a PDF",
		steps: [
			{ name: "Open the PDF", text: "Drop the file on the PDF file area and wait until the page pictures appear." },
			{ name: "Mark the pages", text: "Click the unwanted pages, or type them in the Page numbers box, for example 2, 5-7." },
			{ name: "Delete them", text: "Press Delete pages and read how many are left." },
			{ name: "Check and save", text: "Look through the preview of the new file, then download it." },
		],
	},
	faqs: [
		{ question: "Can I get a deleted page back?", answer: "Not from the new file, because the page is really gone. Your original still has it, so keep that until you have checked the copy." },
		{ question: "How do I delete the last pages of a long file?", answer: "Type the first page to go followed by a dash. In a 30-page file, 29- marks pages 29 and 30." },
		{ question: "Will the file get smaller?", answer: "Usually, by about the size of the pages you take out. Fonts shared by all pages stay, so a text document shrinks less than a scan." },
		{ question: "Why is my PDF refused?", answer: "It is either damaged or locked against changes. The message names the reason and tells you which tool to use first." },
		{ question: "Can I delete blank pages automatically?", answer: "Not here. Look at the pictures and click the empty ones; they are easy to spot." },
		{ question: "Can I change the order at the same time?", answer: "No. This page only takes pages out. Use the page organizer to move them." },
	],
	seoDescription: "Delete pages from a PDF by clicking them or typing ranges like 5-7. The deleted pages are really gone from the file, and links and forms keep working.",
};
