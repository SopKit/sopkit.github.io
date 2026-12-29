import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `If a long PDF has bookmarks for its chapters, this tool cuts it at those bookmarks and gives you one PDF per chapter in a ZIP file. You do not have to look up any page numbers.

## How the cut is made

A new file starts at the page of each bookmark and ends before the page of the next one. In a four-page report with the bookmarks Cover on page 1, Part one on page 2 and an end title on page 4, the result was:

- 001-Cover.pdf with page 1
- 002-Part one.pdf with pages 2 and 3
- 003, with the Hindi title as its name, with page 4

The files are numbered so that they sort in reading order, and the titles become the file names. Characters that Windows does not allow in names, such as a colon or a slash, are replaced by a dash.

## Chapters or sections

By default only the top level counts. Choose the second option if you also want a separate file for every sub-item. In the same report, the sub-item Detail on page 3 then became a file of its own, and Part one was left with page 2.

## When two titles share a page

A PDF can only be cut between pages. If section 2.1 starts halfway down the page where chapter 2 begins, both stay together, in the file named after the first. The list under the result tells you which bookmarks did not get a file, and why. If a chapter ends at the top of a page and the next begins below, that page belongs to the next chapter only.

Pages in front of the first bookmark are not lost. They go into a file called introduction.

## Each part is clean

The parts contain only their own pages. We searched a chapter file for a word that stood in another chapter, and it was not there, neither on a page nor hidden in the file. That matters if you send single chapters to different people.`,
	features: [
		"One PDF per bookmark, packed in a single ZIP",
		"Top level only, or first and second level",
		"File names made from the chapter titles, in order",
		"Shows the page range of every file",
		"Pages before the first bookmark are kept as a separate file",
		"Removes the content of other chapters from each part",
	],
	howToUse: {
		name: "How to split a PDF by chapters",
		steps: [
			{ name: "Check for bookmarks", text: "Open the PDF in your reader and look for an outline at the side. Without one, there is nothing to split by." },
			{ name: "Add the file", text: "Drop the PDF into the box." },
			{ name: "Choose the level", text: "Under Start a new file at, keep the top level or include the second one." },
			{ name: "Split", text: "Press Split by bookmark, read the list of page ranges and download the ZIP." },
		],
	},
	faqs: [
		{ question: "My PDF has no bookmarks. What can I do?", answer: "Add them with the bookmark editor by pasting the table of contents, then come back. Or split by page numbers with the normal splitter." },
		{ question: "Does it work with a printed table of contents?", answer: "Not directly, because that is ordinary text. It has to become bookmarks first." },
		{ question: "How do I open the ZIP on a phone?", answer: "The Files app on iPhone and most Android file managers unpack it when you tap it." },
		{ question: "Do links between chapters still work?", answer: "Only links that stay inside the same part. A link to a page in another file has no target any more." },
		{ question: "Why is one part almost as large as the whole PDF?", answer: "It probably holds most of the pictures. Fonts and images used in several chapters are also stored in each of them." },
	],
	seoDescription: "Split a PDF into one file per chapter using its bookmarks. Files are named after the titles and listed with page ranges. A PDF without bookmarks is refused.",
};
