import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Extracting copies the pages you choose into a new PDF and leaves the rest behind. It suits the moment when someone needs three pages of a hundred-page manual, or when one certificate has to come out of a file with all of them.

## Example

In a 30-page document we typed "3, 12-14" in the Page numbers box and pressed Extract pages. The tool answered "4 pages of 30 saved as a new PDF" and offered thirty-extracted.pdf. It opened with pages 3, 12, 13 and 14 in that order. The size fell from 7.9 KB to 1.7 KB, since the other 26 pages were not taken along.

You can also click the page pictures instead of typing, or mix both.

## What about order and repeats?

Pages are always saved in the order of the original. Typing "14, 3" gives page 3 first. A page that is named twice is taken once. If you need another order, extract first and move the pages in the page organizer, or use the merger, which follows the order you type.

## Nothing else comes along

The rest of the document is not hidden in the new file. A link on page 3 that led to page 20 is removed, because page 20 is not there any more, and the text of page 20 is not in the file either. That matters when the other pages hold salaries, marks or addresses.

- Kept: selectable text, picture quality, web links, form fields on the chosen pages, and bookmarks to them.
- Kept: title and author of the document. Remove them separately if they say too much.
- Lost: a digital signature. A signature covers the whole original file, so a part of it can never carry it.

## Extract, split or delete?

Use this page if you want one new file with a few pages. Use the splitter if you want several files at once, such as one for each chapter. If you want nearly everything except a page or two, deleting is less typing.`,
	features: [
		"Saves any choice of pages as one new PDF",
		"Accepts clicks on page pictures as well as typed ranges",
		"Shows how many of the pages are marked before you start",
		"Leaves no hidden copy of the other pages in the file",
		"Keeps text, links and form fields of the chosen pages",
		"Works with sideways pages and mixed paper sizes",
	],
	howToUse: {
		name: "How to extract pages from a PDF",
		steps: [
			{ name: "Add the file", text: "Drop your PDF on the page. Small pictures of all pages appear." },
			{ name: "Choose pages", text: "Click the ones you want, or write them as 3, 12-14. A dash at the end, as in 20-, means up to the last page." },
			{ name: "Extract", text: "Press Extract pages, check the preview and download the new PDF." },
		],
	},
	faqs: [
		{ question: "Does extracting change my original PDF?", answer: "No. The browser reads it and writes a new file. The one on your disk stays as it was." },
		{ question: "How do I save each page as its own file?", answer: "Use the PDF splitter and choose Single pages. It gives you one PDF for each page and a ZIP with all of them." },
		{ question: "Why is a page number refused?", answer: "It is higher than the number of pages in this file. The message shows the number that does not fit." },
		{ question: "The number printed on the page is different from the one here. Which do I type?", answer: "Type the position in the file, as shown under each picture. A book with a ten-page preface may print \"1\" on the eleventh page." },
		{ question: "Can I extract pages from a protected PDF?", answer: "Remove the protection first with the password you know. A locked file is not opened here." },
	],
	seoDescription: "Pick pages from a PDF by clicking or typing 3, 12-14 and save them as a new file. Text and links stay, and no hidden copy of the other pages is left.",
};
