import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Choose a PDF and this page tells you whether it uses RGB, CMYK, spot colors, gray or a mix, and on which pages. It reads the instructions that draw the text, lines and pictures, so a file with CMYK photos and RGB headings is reported as mixed and not as whichever comes first.

That matters because printing presses work with cyan, magenta, yellow and black ink, while screens work with red, green and blue light. A shop that asks for a CMYK file has to convert everything else, and bright blues, greens and oranges get duller on the way.

## A mixed file, checked

Our test PDF has three pages: red text and a CMYK rectangle on the first, gray text on the second, a photo on the third. The answer was:

- Mixed: this PDF uses both RGB and CMYK.
- RGB: text, images, pages 1 and 3.
- CMYK: drawings, page 1.
- Gray or black: text, page 2.
- Picture: 400 × 300 px, RGB, JPEG, 72 ppi on page 3.

So the shop's question has a precise answer. The rectangle is ready, the heading and the photo are not, and the photo would also be too coarse at 72 ppi.

## What the names mean

- RGB: made for screens. Office programs and browsers nearly always produce it.
- CMYK: the four printing inks.
- Gray or black: a single value for brightness. It prints with black ink alone.
- Spot color: one premixed ink with a name, such as a Pantone shade. The name is shown in quotation marks as it stands in the file.
- "With an ICC profile": the numbers come with a description of what they look like. The profile's own name is not shown.
- Lab: a color described by how it looks, independent of any device.

Black needs a second look. Text in RGB black, 0 0 0, is converted into a mixture of all four inks, and small letters can print with colored edges. If the list shows RGB for text in a black-and-white document, that is the reason to export again.

## How it decides

Each page is read from start to end while keeping track of the current color. A color counts only when something is painted with it, so a value that was set and never used does not show up. Reused parts, such as a letterhead, count for every page that shows them. Comments and form fields are listed but do not change the verdict, because they normally stay off the printed sheet.

## What it cannot tell you

It does not measure how a color will look, does not add up the ink coverage and does not know which ink standard your printer uses. Something painted white or hidden under another shape still counts as a color in use. Nothing is converted either; to print in black only, use Convert PDF to Grayscale, and for real CMYK export from the design program.`,
	features: [
		"Clear verdict: RGB, CMYK, mixed, gray or spot colors only",
		"Pages and purpose for each color system: text, drawings or images",
		"Names of spot colors as stored in the file",
		"Pictures with pixel size, color, format and resolution at the size they are shown",
		"Colors that are set but never painted are left out",
		"Accepts the password of a locked file",
	],
	howToUse: {
		name: "How to check if a PDF is RGB or CMYK",
		steps: [
			{ name: "Add your PDF", text: "Drop it on the PDF file box, and type its password if the box asks for one." },
			{ name: "Press Check colors", text: "A file of several hundred pages takes a few seconds." },
			{ name: "Read the verdict", text: "The first sentence says RGB, CMYK, Mixed, Gray or Spot." },
			{ name: "Find the pages to fix", text: "The lines below show where each color system is used and for what." },
		],
	},
	faqs: [
		{ question: "How can I tell if a PDF is RGB or CMYK without Acrobat Pro?", answer: "Run it through this page. Acrobat Reader does not show it, and the paid version has it under Output Preview." },
		{ question: "Will an RGB PDF print?", answer: "Yes. Office printers expect RGB and convert it themselves. Only commercial presses ask for CMYK, and many of them convert files for you." },
		{ question: "Does this page convert RGB to CMYK?", answer: "No, it only reports. A proper conversion needs the ICC profile of the press, so ask the shop for it and export from your design program." },
		{ question: "Why does my black-and-white document say RGB?", answer: "Its black is stored as red, green and blue values of zero. Many programs do that. It looks the same but may print with four inks." },
		{ question: "What is a Separation color?", answer: "It is the PDF word for a spot color. The inks cyan, magenta, yellow and black can also be stored that way, and those are counted as CMYK here." },
	],
	seoDescription: "Check whether a PDF is RGB, CMYK, gray or mixed, page by page, with spot color names and image resolution. It reports colors and converts nothing.",
};
