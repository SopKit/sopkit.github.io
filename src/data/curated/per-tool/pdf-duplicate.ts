import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Use this page to repeat pages inside one PDF: two copies of a form on consecutive sheets, a certificate twenty times, or a second set of the whole handout behind the first.

## Two orders

Right after each page gives 1, 1, 2, 2, 3, 3. That suits forms where the second sheet is the carbon copy. At the end, set by set gives 1, 2, 3, 1, 2, 3, so each printed set is complete and nobody has to sort paper.

The number you enter counts extra copies. One extra copy means the page appears twice.

## Copies cost almost nothing

A PDF can show the same content on many pages while storing it once. We made ten sets of a four-page report. The result had 40 pages and grew from 4.8 KB to 5.2 KB. A long scanned document behaves the same way, because the pictures are not stored again.

## Links and comments on copied pages

A highlight on page 2 was also on the copy of page 2. Form fields need care, though. Two copies of a field with one name are still a single field, so typing in one changes the other. If you need forms that people fill in separately, make separate files.

## Do you need copies in the file at all?

For printing, the Copies box in the print window does the same job without a new file. Doubling pages in the PDF makes sense when a print shop asks for it, when only some pages are needed more than once, or when the file will be printed two pages per sheet and both halves should be the same.`,
	features: [
		"Copy single pages, ranges or the whole document",
		"Up to 50 extra copies at a time",
		"Copies next to the original or as complete sets at the end",
		"Shared content is stored once, so the file stays small",
		"Page size, rotation, links and highlights are copied too",
	],
	howToUse: {
		name: "How to duplicate pages in a PDF",
		steps: [
			{ name: "Choose the PDF", text: "Drop the file into the box at the top." },
			{ name: "Name the pages", text: "Under Pages to duplicate write 2 for one page, or 2, 4-6 for several." },
			{ name: "Set the copies", text: "Enter the extra copies, then pick a place under Put the copies." },
			{ name: "Create the file", text: "Press Duplicate pages and download the PDF ending in -duplicated." },
		],
	},
	faqs: [
		{ question: "How do I copy the whole PDF several times into one file?", answer: "Write the full range, such as 1-4, and choose At the end, set by set. With 9 extra copies you get ten sets." },
		{ question: "Can I put the same page twice on one sheet?", answer: "Duplicate the page first, then use a pages-per-sheet tool set to 2. Both halves will show the same page." },
		{ question: "Can I copy a page into a different PDF?", answer: "Not here. Extract the page to its own file, then merge the two files." },
		{ question: "What happens to page numbers?", answer: "A printed number is copied along with the page. Add new page numbers after duplicating if they should count on." },
		{ question: "Can I move a copy to another place?", answer: "Yes, in a second step. Open the result in the page organizer and drag the page where it belongs." },
	],
	seoDescription: "Duplicate one page, a range or the whole PDF up to 50 times. Put copies next to the original or as full sets at the end; the file hardly grows.",
};
