import type { ManualToolContent } from "../../tool-manual-content";

// Values checked against Pillow for JPG, PNG, TIFF and AVIF samples; print size worked by hand.
export const content: ManualToolContent = {
	whatItIs: `Find the width and height of an image in pixels. Drop one file or a whole folder's worth, press Show dimensions, and you get the size, the aspect ratio, the megapixels, the print size and the file size of each.

## What a result looks like

For a photo of 1000 × 800 pixels the page shows:

- 1000 × 800 px
- Aspect ratio 5:4
- 0.80 megapixels
- Printed at 300 DPI: 8.5 × 6.8 cm (3.3 × 2.7 in)
- File size 63.7 KB

The print size is the pixel count divided by 300 dots per inch: 1000 / 300 = 3.33 inches, or 8.47 cm. Printed larger, the same photo has fewer dots per inch and starts to look soft.

If the exact ratio is made of awkward numbers, the closest common one is named as well.

## Two sizes for one photo

Phones often save a portrait photo lying on its side and add a tag that says how to turn it. Such a JPG has two sizes, depending on who is asking. Our sample was stored as 640 × 480 but is seen as 480 × 640. This page shows the size as you see it and adds a note when the stored one differs. That note explains a common puzzle: an upload form rejects a portrait photo as landscape, because it does not read the tag. Saving the photo again in an editor usually fixes it.

## Pixels, centimeters and DPI

A digital picture has no size in centimeters until someone picks a resolution. The DPI value inside many files is only a suggestion to the printer. Changing it from 72 to 300 does not add a single pixel. If a form asks for 3.5 × 4.5 cm at 300 DPI, it wants 413 × 531 pixels.

An SVG is a different case. It is drawn from shapes, so the page shows the size that the file asks for, and it stays sharp at any other.

## Many files at once

With several files you get one block for each and a CSV table for a spreadsheet, with the columns file, width, height, ratio, megapixels and bytes. A file that cannot be opened is named in the list and does not stop the others.`,
	features: [
		"Shows width and height in pixels as you see the picture, after any rotation",
		"Points out photos whose stored size differs because of a rotation tag",
		"Gives the aspect ratio and the nearest common one",
		"Works out the print size at 300 DPI in centimeters and inches",
		"Reads JPG, PNG, WebP, GIF, AVIF, HEIC, TIFF and SVG",
		"Lists many files at once and saves the table as CSV",
	],
	howToUse: {
		name: "How to check image dimensions",
		steps: [
			{ name: "Add the images", text: "Drop them on the upload box, or click it to browse. You can pick several." },
			{ name: "Press Show dimensions", text: "Each file gets its own block with the pixel size on the first line." },
			{ name: "Keep the list", text: "Copy takes the text. Download saves the CSV table." },
		],
	},
	faqs: [
		{ question: "How do I find the pixel size of a picture?", answer: "Drop it here and read the first line, for example 1000 × 800 px. Width always comes first." },
		{ question: "How many pixels do I need for an A4 print?", answer: "At 300 dots per inch, A4 needs 2480 × 3508 pixels. At 150 dots per inch, 1240 × 1754 is enough for a notice that is read from further away." },
		{ question: "Why does another program show width and height the other way round?", answer: "The photo is probably stored sideways with a rotation tag. One program follows the tag and the other ignores it." },
		{ question: "How do megapixels follow from the dimensions?", answer: "Multiply width by height and divide by one million. A photo of 4000 × 3000 pixels has 12 megapixels." },
		{ question: "Can I change the size here?", answer: "No, this page only measures. The image resizer on this site changes the pixels, and the DPI converter changes the print setting." },
	],
	seoDescription: "Check the width and height of an image in pixels, with aspect ratio, megapixels and print size at 300 DPI. Many files at once, with a CSV table.",
};
