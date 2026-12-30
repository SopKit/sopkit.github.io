import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Save the bookmarks of a PDF as an outline you can read, a table for a spreadsheet, or JSON for a script. Each entry keeps its level, its title and the page it leads to.

Bookmarks are the clickable list at the side of a PDF reader. Readers let you click them but rarely let you copy the whole list.

## Exported from a real manual

The 38-page manual of the bzip2 program has 27 bookmarks. Its text export looks like the contents page of a book, with two blanks for each level. Some of the lines:

- How to use bzip2, then the sections under it: DESCRIPTION on page 6, OPTIONS on page 7, MEMORY MANAGEMENT on page 8.
- Programming with libbzip2 on page 11, with Error handling on page 13 and High-level interface on page 21.
- Miscellanea on page 34, with Reporting bugs on page 35.

## Good uses for the list

- A table of contents for a document that lacks one. Paste the text version on a page of its own.
- A plan for cutting a large file into chapters. The CSV shows at which page each chapter begins.
- Checking a report before it goes out: titles that say "Untitled", wrong levels or jumps to the wrong page are easy to see in a table.
- Moving bookmarks into another version of the same PDF. Paste the text version into Replace PDF Bookmarks; it understands the indents, the dots and the page numbers.

## Page numbers

The number is the position in the file, counted from 1. If the printed numbers start later, for example after a cover and a foreword, they differ by the same amount throughout. A bookmark can also open a web page; then the address stands in place of the number. One that leads nowhere is marked "no page", which usually means that its page was deleted at some point.

## No bookmarks?

Many PDFs have none. A contents page inside the document is ordinary text with links on it, and Export PDF Annotations with the Links setting reads those. Word writes bookmarks only when you switch them on in the options of its PDF export, so exporting again may be the quickest fix.`,
	features: [
		"Outline as indented text with dots and page numbers, which Replace PDF Bookmarks can read back",
		"CSV with level, title, page and link",
		"JSON with nested entries for scripts",
		"Bookmarks that open a website keep their address",
		"Entries without a target page are marked",
	],
	howToUse: {
		name: "How to export bookmarks from a PDF",
		steps: [
			{ name: "Load the PDF", text: "Drop it on the PDF file box and type its password if the box asks for one." },
			{ name: "Press Export bookmarks", text: "The outline is shown right away with all levels." },
			{ name: "Copy or download", text: "Copy takes the text version. The TXT, CSV and JSON files can be saved one by one or together." },
		],
	},
	faqs: [
		{ question: "How do I turn PDF bookmarks into a table of contents?", answer: "Export them and paste the text version into your document. Titles are indented by level and end with the page number." },
		{ question: "Can I get the bookmarks into Excel?", answer: "Yes. Open the CSV file; level, title, page and link each have a column." },
		{ question: "Why are the page numbers off by a few pages?", answer: "They count the pages of the file, not the numbers printed on them. Covers and forewords make the difference." },
		{ question: "Can I edit the bookmarks and put them back?", answer: "Yes. Change the text version, paste it into Replace PDF Bookmarks and save the new PDF there." },
		{ question: "Are browser bookmarks meant here?", answer: "No. This is about the outline inside a PDF, not about saved websites." },
	],
	seoDescription: "Export the bookmarks of a PDF as an indented outline, CSV or JSON with levels and page numbers. Page numbers count from the first page of the file.",
};
