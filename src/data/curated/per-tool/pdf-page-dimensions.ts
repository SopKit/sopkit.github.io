import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Drop a PDF here to see how large each page is, in millimetres, inches and points, with the paper name when it matches a standard size. A summary at the top groups pages of equal size, so one odd page in a long document stands out at once.

People usually need this before sending a file to a printer, when an upload form insists on A4, or when a print comes out with unexpected white bars.

## A mixed file, line by line

We checked a five-page test PDF and compared the answer with the program pdfinfo; all figures agreed.

- Page 1: A4 Portrait, 210.0 × 297.0 mm.
- Page 2: Letter Landscape, 11.00 × 8.50 in.
- Page 3: A4 Landscape. The sheet is stored upright with a rotation of 90°, so you see it lying down, and that is what the headline reports.
- Page 4: Custom, 190.5 × 254.0 mm. The full sheet is Letter, but it was cropped by half an inch on every side, and a reader shows only the cropped part.
- Page 5: Custom, 960 × 540 pt, a 16:9 slide.

## Reading the box lines

Each page also lists its five boxes as left, bottom, right and top in points, measured from the lower left corner.

- MediaBox: the full sheet the page was made on.
- CropBox: the part that is shown and printed. The headline size comes from here.
- BleedBox: the area including extra colour that will be trimmed off.
- TrimBox: the finished size after cutting. This is the one a print shop asks about.
- ArtBox: the extent of the meaningful content, rarely used.

Files from office programs define only the first box, and the other four then repeat it. If a print shop wants 3 mm of bleed, the BleedBox should be about 8.5 points larger than the TrimBox on every side.

## Points, millimetres and inches

PDF measures in points: 72 points to the inch, and an inch is 25.4 mm. A4 is therefore 595.28 × 841.89 points, although many programs round it to 595 × 842. Sizes within about 1 mm of a standard still get its name. The names covered are A0 to A6, B3 to B5, Letter, Legal, Tabloid and Executive; everything else is called Custom.

Do not mix up A4 and Letter. Letter is 6 mm wider and 18 mm shorter, which is why a document made in the United States often loses a line or gains white bars on an A4 printer.

## What it does not tell you

A PDF page has no pixel size and no single DPI. Resolution belongs to the pictures on the page, so a 300 DPI requirement cannot be checked from these numbers. The page also only reports; to change a size use Resize PDF Pages, and to make all pages equal run that on the whole document.

A file with a password or permission limits has to be unlocked before it can be measured.`,
	features: [
		"Size of every page in millimetres, inches and points",
		"Paper names for A0 to A6, B3 to B5, Letter, Legal, Tabloid and Executive",
		"Summary that groups equal pages and lists their numbers",
		"Accounts for rotation and cropping, so sizes match what you see",
		"Lists MediaBox, CropBox, BleedBox, TrimBox and ArtBox",
		"Copy button for pasting the report into an email to a printer",
	],
	howToUse: {
		name: "How to check PDF page sizes",
		steps: [
			{ name: "Choose the PDF", text: "Drop it on the PDF file box; nothing is changed in the file." },
			{ name: "Limit the pages if you like", text: "Leave the Pages box blank for all, or type a range such as 1-10." },
			{ name: "Press Show page sizes", text: "Read the summary first. More than one line means the document mixes sizes." },
			{ name: "Look up a single page", text: "Scroll to its entry for the exact size, rotation and boxes, or press Copy to keep the whole report." },
		],
	},
	faqs: [
		{ question: "How do I know if my PDF is A4?", answer: "The first line should read A4 Portrait or A4 Landscape for all pages. A4 is 210 × 297 mm or 595 × 842 points." },
		{ question: "Why does another program show a different size?", answer: "Check the unit first, then which page and which box is meant. Some programs report only the first page, or the full MediaBox instead of the cropped size." },
		{ question: "What size is a PDF page in pixels?", answer: "It has none until it is turned into a picture. At 300 DPI an A4 page becomes about 2480 × 3508 pixels, at 150 DPI about 1240 × 1754." },
		{ question: "What does Custom mean?", answer: "The page is not within about 1 mm of any of the listed paper sizes. Slides, receipts, posters and cropped scans are typical cases." },
		{ question: "Can I see which pages are landscape?", answer: "Yes. The summary names the orientation of each group and the page numbers in it." },
	],
	seoDescription: "Check the size of every PDF page in mm, inches and points, with paper name, rotation and boxes. Pages of odd size are grouped so they stand out.",
};
