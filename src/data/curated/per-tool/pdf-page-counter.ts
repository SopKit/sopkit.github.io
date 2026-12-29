import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Drop one PDF to see how many pages it has, or a whole batch to get the count of each file and the total. For a single file you also learn the paper size of the pages and how many sheets you need when printing on both sides.

One file is quick to check in any reader. The page earns its place when a copy shop charges by the page, a translator quotes for a folder of documents, or an exam office wants to know what 40 submissions add up to.

## A batch with a problem file in it

We added five PDFs at once: a 3-page sample, a 38-page manual, a file with print restrictions, a blank page and one locked with a password. The answer began with "45 pages in 4 files" and then listed each name with its count: 3, 38, 3 and 1. The locked file stood in the same list as "not counted", with the reason. A CSV table with the same figures came along for the invoice.

If all the locked files share one password, type it under Open password before you count, and they are included.

## Pages, sheets and printed numbers

These three are easy to confuse.

- Pages are what is counted here, including blank ones and the cover.
- Sheets are pieces of paper. Three pages printed on both sides need two sheets, and the back of the second stays empty.
- Printed page numbers belong to the text. A book whose foreword runs from i to xii and whose first chapter starts at 1 has twelve pages more than its last number says.

## Paper size and orientation

For a single file the sizes are grouped, for example "38 × Letter Portrait". More than one group means the document mixes formats, and pages lying on their side are listed by number. That is worth knowing before a print run, because a printer set to A4 will shrink or cut the others.

A page is measured the way a reader shows it: cropped and turned as the file says.

## Limits

The files are opened one after another in your browser, so a few hundred large ones take some time; you can stop at any moment. Only PDFs are counted. Word files have no fixed number of pages until they are laid out, so save those as PDF first. A file that is damaged is named and skipped, and the total then says how many files it covers.`,
	features: [
		"Counts one PDF or many in one go, with a total",
		"CSV table with the count of every file",
		"Number of sheets for printing on both sides",
		"Paper sizes grouped, and landscape pages listed by number",
		"Locked or damaged files are named and left out of the total",
	],
	howToUse: {
		name: "How to count the pages of PDF files",
		steps: [
			{ name: "Add the PDFs", text: "Drop one or many on the PDF files box. More can be added before you start." },
			{ name: "Fill in Open password if needed", text: "It is tried on every protected file in the list." },
			{ name: "Press Count pages", text: "With one file you get its sizes too; with several you get a list and the total." },
			{ name: "Save the table", text: "After a batch, download the CSV to open the counts in a spreadsheet." },
		],
	},
	faqs: [
		{ question: "Can I count the pages of several PDFs at once?", answer: "Yes. Add them all, and the first line of the result gives the total over all files that could be opened." },
		{ question: "Does it count blank pages?", answer: "Yes. A blank page is a page of the file and is printed like the others." },
		{ question: "Why is the last page number different from the count?", answer: "Covers, tables of contents and forewords are often numbered separately or not at all. The count here is the number of pages in the file." },
		{ question: "How many sheets of paper will I need?", answer: "For both sides it is half the number of pages, rounded up. A single file shows it in the second line." },
		{ question: "Can it count pages of a protected PDF?", answer: "If the file opens without a password, yes, even when printing or copying is blocked. Otherwise the Open password is needed." },
	],
	seoDescription: "Count the pages of one PDF or a whole batch, with a total and a CSV table. Shows paper sizes and sheets needed; locked files need their password.",
};
