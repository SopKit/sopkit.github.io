import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A CBZ comic is a ZIP file full of pictures. This page unpacks it, sorts the pictures the way a comic reader does, and writes them into one PDF that any phone, printer or e-reader can open.

## The order of the pages

Sorting is where simple converters fail: by plain alphabet, page10 comes before page2. Here the numbers inside the names are compared as numbers. Our test book had page1.jpg, page2.jpg, page10.png and page11-12.webp, and that is how they came out, with the double page last. After the run you see the list of names in the order used, so you can compare it with the book.

Files that are not pages are skipped: ComicInfo.xml, notes, and the hidden files that a Mac adds.

## Page size

- Fit images gives each page the shape of its picture, without borders. One pixel becomes one point. That is best for reading on a screen, and wide double pages stay whole.
- A4, Letter, A5 and the other papers fit each picture onto a sheet. Choose one of them for printing. Wide pictures get a sideways sheet.

## Quality

JPEG pages are put into the PDF as they are and are not pressed again. The PDF is about as large as the CBZ was. PNG pages stay exact. WebP, AVIF, GIF and BMP pages are turned into PNG, since PDF does not know those formats, and that can make the file larger.

## What does not work

- CBR files. They are RAR archives, and a renamed CBR with the ending .cbz is one too. The tool notices this and says so. Unpack it with 7-Zip or The Unarchiver and make a ZIP of the pictures.
- Archives above 128 MiB or 250 pages. Split them first.
- Books with a password, and ZIP files that are damaged.

The PDF has no text to search, because the speech bubbles are part of the drawings.`,
	features: [
		"Sorts page2 before page10",
		"Shows the page order it used",
		"Puts JPEG pages in without new compression",
		"Reads JPG, PNG, WebP, GIF, BMP and AVIF pages",
		"Page in the shape of the picture, or on A4, Letter and others",
		"Skips ComicInfo.xml and hidden system files",
	],
	howToUse: {
		name: "How to convert a CBZ comic to PDF",
		steps: [
			{ name: "Choose the comic", text: "Drop a .cbz file, or a .zip with pictures." },
			{ name: "Pick the page size", text: "Keep Fit images for reading, or choose a paper under Page size for printing." },
			{ name: "Convert", text: "Press Convert to PDF and check the list of pages." },
			{ name: "Save", text: "Download the PDF. It has the same name as the comic." },
		],
	},
	faqs: [
		{ question: "How do I convert a CBR file?", answer: "Unpack it with 7-Zip, WinRAR or The Unarchiver, select all pictures, make a ZIP file of them and choose that here." },
		{ question: "Will the PDF be larger than the comic?", answer: "With JPEG pages it is nearly the same. With WebP or AVIF pages it can become several times larger." },
		{ question: "Can I join several issues?", answer: "Convert them one by one and join the PDF files with a merge tool." },
		{ question: "The pages are in the wrong order. Why?", answer: "The names in the archive are misleading, for example cover.jpg after chapter1.jpg. Rename the pictures so that they start with numbers such as 000 and 001, and zip them again." },
		{ question: "Is this good for a Kindle?", answer: "A PDF works on it, but cannot be adapted to the small screen. For a Kindle, a comic converter that makes its own format gives a better result." },
	],
	seoDescription: "Convert CBZ comics to PDF with pages in the right order. JPEG pages keep their quality, double pages stay whole, and you can fit pages to A4 for printing.",
};
