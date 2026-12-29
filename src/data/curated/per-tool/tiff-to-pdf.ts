import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Scanners and fax machines save TIFF files, and hardly anyone you send them to can page through them. This tool turns them into a PDF. A TIFF with many pages becomes a PDF with as many pages, and several TIFF files are joined in the order of the list.

## Pages keep their real size

A scanner writes into the file how many dots it took for each inch. The tool reads that number and gives the PDF page the size of the paper that lay on the glass. One of our test files was a fax of 1654 by 2339 pixels at 200 DPI. 1654 divided by 200 is 8.27 inches, or 210 mm, and the PDF page came out as 210 by 297 mm, which is A4.

This also works for fax pages with different values across and down, such as 204 by 98 DPI. Without that care they look squashed to half their height.

Some programs leave the number out. Then one pixel becomes one point, pages can be huge, and the result line says so. Choose A4 or Letter under Page size in that case.

## A mixed pile

For the check we joined a file with three different pages and a two-page fax. The PDF had five pages: four in A4 and one of 152 by 102 mm, in the right order. Colours of a CMYK picture were right as well.

- Black and white fax pages, gray, colour, palettes and CMYK are read.
- LZW, Group 3 and 4, PackBits, Deflate and JPEG compression work.
- A page may have up to 16,384 pixels a side and 32 million in all. That is enough for A3 at 300 DPI.

## Nothing is made worse

The pictures go into the PDF without loss, so a photo from a TIFF can make a large PDF. Run it through a PDF compressor when it has to go by mail. The words stay pictures of words; to search them, add a text layer afterwards with an OCR tool.`,
	features: [
		"Turns every page of a multipage TIFF into a PDF page",
		"Joins several TIFF files into one PDF",
		"Uses the DPI of the scan for the page size",
		"Corrects fax pages with uneven resolution",
		"Fits pages to A3, A4, A5, Letter or Legal if you prefer",
		"Tells you when a file is not a TIFF, whatever its name says",
	],
	howToUse: {
		name: "How to turn TIFF scans into a PDF",
		steps: [
			{ name: "Add the scans", text: "Drop one or more .tif or .tiff files and put them in order in the list." },
			{ name: "Choose the page size", text: "Keep Size of the scan under Page size, or pick a paper such as A4." },
			{ name: "Convert", text: "Press Convert to PDF. The result shows the number of pages and their size in millimetres." },
			{ name: "Download", text: "One file keeps its name. Several files become scans.pdf." },
		],
	},
	faqs: [
		{ question: "Only some pages are needed. Can I choose?", answer: "Yes, type them in the Pages box, for example 1, 3-5. With several files, the same page numbers are taken from each one." },
		{ question: "Why are my pages as large as a poster?", answer: "The file does not state its DPI. Pick a paper under Page size and the picture is fitted to it, wide pictures on a sideways sheet." },
		{ question: "Does it open BigTIFF or GeoTIFF?", answer: "BigTIFF files, made for sizes above 4 GB, are not supported. A GeoTIFF is opened as a plain picture if it is within the limits." },
		{ question: "Can I search the text afterwards?", answer: "Not yet. Put the PDF through a tool that adds a searchable layer by OCR." },
		{ question: "Is there a size limit?", answer: "Each file can have up to 128 MB and 512 pages." },
	],
	seoDescription: "Convert TIFF scans and faxes to PDF at their true paper size. Joins several files, keeps all pages of a multipage TIFF and corrects uneven fax resolution.",
};
