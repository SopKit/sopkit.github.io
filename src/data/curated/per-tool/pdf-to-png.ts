import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Each page of the PDF becomes one PNG picture. PNG stores every pixel exactly, so small letters, thin lines and flat colours stay clean, with none of the grey specks that JPG leaves around text.

## Leaving out the white paper

Most converters always paint a white sheet behind the page. Here you can switch on "Transparent background", and only the things that the PDF itself draws are kept: letters, lines, logos and pictures. That is handy for putting a diagram or a formula on a coloured slide. It has a limit. If the PDF draws its own white rectangle, as scans and some design programs do, that white stays, because it is part of the page.

## Choosing the DPI

DPI says how many pixels are made for each inch of paper.

- 72 gives a small preview, 595 by 842 pixels for an A4 page.
- 150 is the value at the start. An A4 page becomes 1240 by 1754 pixels, which reads well on a screen.
- 300 suits printing, or cutting out a detail.

Our two-page sample in A4, with text and a list, gave two pictures of 1240 by 1754 pixels at 150 DPI, 152 KB together. You can check the size with a calculator: A4 is 210 mm wide, 210 divided by 25.4 is 8.27 inches, and 8.27 times 150 is 1240.

The DPI is also written into each file. A layout program such as Word or InDesign then places the picture at the size of the original page and not at some guessed size.

## When PNG is the wrong choice

A scanned page or a page full of photos makes a very large PNG, often many times the size of a JPG that looks the same. Take JPG or WebP for those. And if you want the photos inside the PDF rather than whole pages, use a tool that extracts images.

Big sheets have an upper limit, because a browser can only draw so many pixels. The tool tells you the highest DPI that works for the page. For A4 that is 813.`,
	features: [
		"One lossless PNG for each page",
		"Optional transparent background in place of white paper",
		"Any resolution from 20 to 1200 DPI, within the limits of the browser",
		"Stores the DPI in the file, so it prints at the right size",
		"Page choice such as 1, 3-5 or 2- for page 2 to the end",
		"Opens locked files with the password you type",
		"All pictures together in one ZIP",
	],
	howToUse: {
		name: "How to save PDF pages as PNG",
		steps: [
			{ name: "Choose the PDF", text: "Drop the file on the page. Fill in Pages if you do not need all of them." },
			{ name: "Set the size", text: "Keep 150 in Resolution (DPI) for screens, or type 300 for print. Switch on Transparent background if you need it." },
			{ name: "Convert", text: "Press Convert to PNG. Every page appears as a picture with its own Download button." },
			{ name: "Save them all", text: "With more than one page, Download All puts the pictures into one ZIP." },
		],
	},
	faqs: [
		{ question: "Why is my transparent PNG still white?", answer: "The PDF paints that white area itself. Scans always do, since the paper is part of the photo. A background remover for pictures can help there." },
		{ question: "Is there any loss of quality?", answer: "The PNG itself loses nothing. But letters turn into pixels, so they get blurry if you enlarge the picture far beyond its size. Pick a higher DPI before you convert." },
		{ question: "How are the files named?", answer: "By the name of the PDF and the page number, for example report-page-04.png. Zeros are added so that the files sort in page order." },
		{ question: "Can I get the pages in one long picture?", answer: "Not here. Save the pages first and put them together with an image joiner." },
		{ question: "It says that the page needs more pixels than a browser can draw. What now?", answer: "Lower the Resolution to the number in the message. Posters and plans reach the limit sooner than A4 pages." },
	],
	seoDescription: "Convert PDF pages to sharp PNG pictures at the DPI you need. Optional transparent background, DPI stored in the file, page ranges and locked PDFs work.",
};
