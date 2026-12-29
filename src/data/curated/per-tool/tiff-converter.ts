import type { ManualToolContent } from "../../tool-manual-content";

// Checked with 12 TIFFs: fax, JPEG, LZW, palette, CMYK, 16-bit, alpha, turned and three-page
// files, compared with the Pillow library, plus ZSTD and floating point, which are refused.
export const content: ManualToolContent = {
	whatItIs: `Convert TIFF to JPG or PNG, with every page of the file saved as its own picture. A scanned contract of three pages in one .tif gives three files ending in page-1, page-2 and page-3.

Most browsers cannot show a TIFF at all, only Safari can, and many image programs open just the first page without saying so. This tool counts the pages and saves all of them unless you ask for certain ones.

## JPG or PNG?

It depends on where the TIFF came from:

- A photo or a color scan: JPG. A test photo of 15.64 MB became 1.40 MB at quality 90.
- Text, a fax or a line drawing: PNG. It keeps letters sharp, where JPG leaves gray specks around them.
- Something you will edit or archive: PNG, since it loses nothing. The same photo took 10.69 MB.

Fax pages are a special case, because fax compression is extremely good at black and white. A test page of A4 at 600 DPI with little on it was only 4.1 KB as TIFF. The PNG of 4960 × 7016 pixels took 670.4 KB, and the JPG 555.0 KB.

## Choosing pages

Leave the "Pages" box empty for everything. Write 2 for one page, or 1, 3-5 for a selection. If the file has fewer pages than you typed, the tool tells you how many there are.

To keep the pages together, a PDF suits better than loose pictures. The TIFF to PDF tool on this site makes one.

## What is inside a TIFF

TIFF is more of a container than a format, and programs fill it in many ways. These were tested and come out with the right colors:

- No compression, LZW, fax and JPEG
- Black and white, gray, indexed color, RGB and transparent pictures
- Pages that a scanner stored sideways, which are turned upright

Two kinds are reduced. Files with 16 bits per color are saved with 8. Print files in CMYK are converted with a simple formula that ignores the printer profile, so colors can differ from what your print shop sees.

## Files it refuses

ZSTD compression, floating-point data from scientific cameras or maps, and BigTIFF are turned down with a message. A wrong picture would be worse than none. Open such a file in the program that made it and save it again with LZW compression and 8 bits per color.`,
	features: [
		"Saves every page, or only the page numbers you type",
		"Reads fax, LZW and JPEG compression",
		"Turns sideways scans upright",
		"Opens A4 pages scanned at 600 DPI",
		"Writes JPG, PNG, WebP or BMP",
		"Refuses unsupported data with a reason, not with a wrong picture",
	],
	howToUse: {
		name: "How to convert TIFF to JPG or PNG",
		steps: [
			{ name: "Add the TIFF", text: "Drop one or more .tif or .tiff files on Choose TIFF files." },
			{ name: "Set the format", text: "JPG is selected. Switch Save as to PNG for text and line drawings." },
			{ name: "Limit the pages", text: "Type numbers in the Pages box if you do not need them all." },
			{ name: "Save", text: "Download single pages, or press the ZIP button to get the full set." },
		],
	},
	faqs: [
		{ question: "Is there a difference between TIF and TIFF?", answer: "No, only the ending. Both contain the same kind of file." },
		{ question: "Will my scan lose quality as a JPG?", answer: "A little, mostly around text. Set the quality to 95 or choose PNG if the page has small print." },
		{ question: "Why do the colors of my print file look different?", answer: "It is probably CMYK. The conversion does not use the color profile, so ask the print shop for an RGB export if the colors must match." },
		{ question: "Can it read a GeoTIFF?", answer: "Only if it holds an ordinary 8 or 16-bit picture. The map position is not kept, and elevation data in floating point is refused." },
		{ question: "Does the DPI value carry over?", answer: "No. The number of pixels is the same, but the new file does not state a resolution. You can add one with the image DPI converter on this site." },
		{ question: "How large can a page be?", answer: "Up to 32 megapixels for any supported kind, and up to 120 for plain files without JPEG data or a turned page." },
	],
	seoDescription: "Convert TIFF to JPG or PNG and get every page as its own picture, or pick pages such as 1, 3-5. Opens fax, LZW and JPEG TIFFs and 600 DPI scans.",
};
