import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `BMP is the plainest picture format there is: a short header, then the colour of every pixel, one after the other. This page draws your PDF pages and writes them as uncompressed 24-bit BMP files, which old programs, machines and small displays can read without any extra software.

## Who still needs BMP?

- Label printers, engravers, embroidery and signage machines whose software only imports bitmaps.
- Microcontroller displays, where a sketch reads the pixels straight from an SD card.
- Old Windows programs and teaching material about image processing.

For anything else, PNG is the better pick. It holds exactly the same pixels in a fraction of the space, and every current program opens it.

## The size can be worked out before you start

A BMP does not shrink for an empty page. Take the width in pixels, times three bytes, rounded up to a multiple of four, times the height, plus 54 bytes for the header. Our A4 test page at 150 DPI measured 1240 by 1754 pixels: 1240 times 3 is 3720, times 1754 is 6,524,880, plus 54 gives 6,524,934 bytes. The downloaded file had exactly that size.

At 300 DPI the same page needs four times as much, about 26 MB. Twenty such pages are half a gigabyte, so choose only the pages you need.

## Fitting a machine

Many devices want a certain number of pixels and not a DPI. Divide the pixels you need by the width of the page in inches. A display 320 pixels wide and an A4 page, 8.27 inches wide, make 39 DPI. The resolution is stored in the file, so software that respects it uses the real paper size.

The colours are always 24-bit: eight bits each for red, green and blue. If your machine asks for 1-bit black and white or for 256 colours, open the file in Paint or another editor and save it again in that depth. Transparent areas do not exist in this kind of BMP; the page gets white paper.`,
	features: [
		"Uncompressed 24-bit BMP, readable by almost any software",
		"Resolution from 20 DPI for tiny displays upwards",
		"Writes the DPI into the file header",
		"Sideways pages come out as a reader shows them",
		"Shows size and pixels of the result",
	],
	howToUse: {
		name: "How to make BMP files from a PDF",
		steps: [
			{ name: "Open the PDF", text: "Drop it in the box and enter the page numbers in Pages, for example 1 or 2-4." },
			{ name: "Work out the resolution", text: "Type it into Resolution (DPI). Use pixels needed divided by page width in inches when a device gives you a pixel size." },
			{ name: "Convert and save", text: "Press Convert to BMP, check the pixel size in the first line, and download the files." },
		],
	},
	faqs: [
		{ question: "Why are BMP files so large?", answer: "Nothing in them is compressed. A blank page takes the same space as a full one." },
		{ question: "Is BMP sharper than PNG?", answer: "No. Both keep every pixel. A BMP that you save as PNG and back again has the same pixels." },
		{ question: "Can I get a 1-bit bitmap for a thermal printer?", answer: "Not directly. Convert to BMP or PNG here and reduce it to two colours in an image editor, where you can judge the threshold by eye." },
		{ question: "Which programs open the result?", answer: "Paint, Photoshop, GIMP and nearly every other picture program, old or new. Web browsers show BMP files too." },
		{ question: "Are the rows stored from the bottom up?", answer: "Yes, as in most BMP files, with a positive height in the header. Software for microcontrollers usually expects this." },
	],
	seoDescription: "Convert PDF pages to uncompressed 24-bit BMP files for old software, machines and small displays. Set the DPI and work out the exact file size beforehand.",
};
