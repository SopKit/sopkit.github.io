import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Put two or more PDFs into one file, in the order you choose. Each file can go in whole or with some of its pages only.

## Order and pages

The list shows the files from first to last. Move them with the arrow buttons. Under each name is a box called Pages to use. Leave it empty for all pages, or type what you need. The order you type counts here: "5, 1-3" puts page 5 in front. That makes the merger useful for a single job many people solve by printing: take the signed last page from one file and place it behind the text of another.

If you need a page twice, add its file twice.

## A small example

We joined a six-page file that has upright, sideways and A5 sheets with a two-page form. The result said "2 files, 8 pages in all". Every sheet kept its own size and direction. A merged PDF does not need one paper size; readers show each page as it is, and the printer driver decides how to fit it.

## What is carried over

- Bookmarks of each file.
- Links, both to websites and to other pages of the same file. A link to a page you left out is removed.
- Form fields. If two forms both have a field called "name", the second is renamed, so that typing in one box does not fill the other.
- Text and pictures, unchanged.

Not carried over are digital signatures, since a signature is valid only for the exact file it was made for, and special page labels such as roman numerals.

## Files that cannot be joined

A locked, damaged or mislabelled file is refused when you add it, with its name and the reason. The others stay in the list. For a locked PDF, make an unlocked copy with the password first. Pictures have to be turned into a PDF before they can be added.

The merged file is about as large as its parts together. If it is too big for a mail, compress it after merging, not before. Then you do it once.`,
	features: [
		"Joins any number of PDFs in the order you set",
		"Takes all pages of a file or only the ones you type",
		"Keeps the typed order of pages, for example 5, 1-3",
		"Keeps bookmarks, links and fillable fields",
		"Accepts mixed paper sizes and sideways pages",
		"Names the file and the reason if one cannot be read",
	],
	howToUse: {
		name: "How to merge PDF files",
		steps: [
			{ name: "Add the files", text: "Drop them all at once or one after the other." },
			{ name: "Put them in order", text: "Use the arrows. The first file in the list comes first in the result." },
			{ name: "Choose pages", text: "Leave Pages to use empty for whole files, or type 5, 1-3." },
			{ name: "Merge", text: "Press Merge PDF files and download merged-document.pdf." },
		],
	},
	faqs: [
		{ question: "Is there a limit on the number of files?", answer: "No fixed one. The memory of your device sets the limit. On a phone, stay below about a hundred megabytes in total." },
		{ question: "Does merging reduce the quality?", answer: "No. Pages are copied without being drawn again." },
		{ question: "Can I merge PDFs of different sizes?", answer: "Yes. Each page keeps its size. Use a resize tool afterwards if all should be A4." },
		{ question: "What happens to fields with the same name?", answer: "The later one gets a number added to its name, so both keep their own answer." },
		{ question: "Can I put a page from one PDF into the middle of another?", answer: "Add the main file twice: once with the pages before that spot, once with the pages after it, and the other file between them." },
		{ question: "Can I merge Word files or photos?", answer: "Turn them into PDFs first, with the Word to PDF or image to PDF converter." },
	],
	seoDescription: "Merge PDF files in the order you want, whole or with selected pages. Keeps bookmarks, links and form fields, and accepts mixed page sizes.",
};
