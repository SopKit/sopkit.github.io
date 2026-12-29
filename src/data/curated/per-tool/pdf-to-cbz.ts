import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Comic readers on tablets and e-readers like CBZ files better than PDF: pages turn faster, double pages work, and a library app can keep your place. This tool draws each page of a PDF as a picture and packs the pictures in order into a .cbz file.

## What is inside a CBZ?

Nothing secret. It is a ZIP file with pictures, renamed. Readers show them sorted by name, so the names count. Here they are page-0001.jpg, page-0002.jpg and so on, which keeps page 10 behind page 9. In our two-page trial the file held exactly two entries, 62,913 and 48,283 bytes, and could be opened with any ZIP program after changing the ending.

## JPEG or PNG, and how many DPI

- JPEG at 90 percent is the right choice for scanned comics, manga with gray tones and coloured art.
- PNG suits line art drawn on a computer and black text on white. The files are larger.

For the resolution, look at your screen. A comic page is about 6.6 by 10.2 inches. At 150 DPI that is 990 by 1530 pixels, fine for a phone or a small e-reader. A tablet with 2048 by 2732 pixels deserves 250 DPI. More than the screen can show only costs space.

## Limits

One file takes up to 250 pages and 128 MiB. Split a thick volume with the Pages box, for example 1-200 and 201-400, and you get two books that a reader can sort as volume one and two.

Pages become pictures, so text cannot be selected any more. For a novel or a manual, EPUB is the better format, since its text adapts to the screen.

## Metadata

The CBZ holds only pages. Title, series and number of the issue are not in it. Give the file a clear name, such as "Series 012 (2026).cbz"; library programs like Komga, Kavita or ComicRack read the number from the name, and some can add the details later.`,
	features: [
		"Pages in the right order, with names that every reader sorts well",
		"JPEG with adjustable quality, or PNG",
		"Resolution to match your tablet or e-reader",
		"Up to 250 pages in one book",
		"Page ranges for splitting thick volumes",
		"Progress for each page while it works",
	],
	howToUse: {
		name: "How to make a CBZ from a PDF",
		steps: [
			{ name: "Choose the PDF comic", text: "Drop the file. Leave Pages empty for the whole book, or type a range." },
			{ name: "Set picture format and size", text: "Take JPEG or PNG under Page image format, and set Resolution (DPI) for your screen." },
			{ name: "Pack it", text: "Press Make CBZ and wait until all pages are drawn." },
			{ name: "Move it to your reader", text: "Download the .cbz file and copy it to the comics folder of your app or device." },
		],
	},
	faqs: [
		{ question: "Does a Kindle open CBZ files?", answer: "Not by itself. Convert the CBZ with Kindle Comic Converter or Calibre first. Kobo and PocketBook readers open CBZ directly." },
		{ question: "Is the picture quality as good as in the PDF?", answer: "Pages are drawn anew at the DPI you choose. If the PDF holds scans, choose a DPI near that of the scan to lose as little as possible." },
		{ question: "What is the difference between CBZ and CBR?", answer: "CBZ is a ZIP file and CBR is a RAR file. Both hold pictures, and nearly all comic readers open both." },
		{ question: "Can I read right to left, as in manga?", answer: "Yes, set that in the reader app. The file itself does not store the direction." },
		{ question: "Why is the CBZ larger than the PDF?", answer: "A PDF with drawn lines and letters is tiny, and pictures of the same pages are not. Lower the DPI or the JPEG quality." },
	],
	seoDescription: "Convert a PDF comic to CBZ for your tablet or e-reader. Choose JPEG or PNG, DPI and page range. Pages are named so that every reader keeps the order.",
};
