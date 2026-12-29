import type { ManualToolContent } from "../../tool-manual-content";

// Every pixel count, file size and warning below comes from running this tool
// on a 1200 x 900 px JPG. Passport sizes: gov.uk, canada.ca, travel.state.gov.
export const content: ManualToolContent = {
	whatItIs: `To resize an image in cm, enter the width and height in centimeters, pick a DPI (dots per inch) and choose your photo. The tool works out the pixels, crops the photo to that shape and saves a JPG or PNG that prints at the size you typed. For a 3.5 × 4.5 cm photo at 300 DPI, that is 413 × 531 pixels.

## Why it needs a DPI

A picture file is a grid of pixels and has no length of its own. DPI says how many of those pixels go into each inch of paper, and an inch is exactly 2.54 cm, so:

- pixels = centimeters ÷ 2.54 × DPI
- 3.5 ÷ 2.54 × 300 = 413.4, rounded to 413
- 4.5 ÷ 2.54 × 300 = 531.5, rounded to 531

The same 3.5 × 4.5 cm photo is 276 × 354 pixels at 200 DPI and 827 × 1063 at 600. All of them print the same size; higher numbers hold more detail. If a form gives centimeters and says nothing about DPI, 300 is a safe choice for print.

Common sizes at 300 DPI:

- 2.5 × 3.5 cm: 295 × 413 px
- 3.5 × 4.5 cm: 413 × 531 px
- 5 × 7 cm: 591 × 827 px
- 2 × 2 inch (5.08 × 5.08 cm): 600 × 600 px
- 10 × 15 cm: 1181 × 1772 px
- A4, 21 × 29.7 cm: 2480 × 3508 px

## The size is stored in the file

Many resizers stop at the pixel count. A program that opens such a file finds no DPI in it, assumes 72 or 96, and reports a 413-pixel photo as about 15 or 11 cm wide. This tool also writes the DPI into the JPG or PNG, and the Result panel reads it back from the finished file under "DPI stored in the file". We checked a saved photo with two other programs, the file command on Linux and the Pillow library. Both read 300 DPI, which makes it 3.50 × 4.50 cm.

## When your photo has another shape

A 4:3 phone photo does not fit a 3.5 × 4.5 cm frame, so something has to give. You choose what:

- Crop the edges fills the whole frame. A slider picks which part to keep.
- Add white bars keeps the whole photo and fills the rest with white.
- Keep its proportions lets you type one side and works out the other. A 4:3 photo set to 100 mm wide becomes 75 mm high.
- Stretch it forces both numbers and distorts faces. Use it only for flat patterns.

## Staying under a KB limit

Upload forms often want a size in cm and a maximum in KB. Type the limit in "Largest file size in KB" and the tool looks for the highest JPG quality that fits. Our test photo at 3.5 × 4.5 cm was 42 KB without a limit. A limit of 20 KB gave 19.4 KB at quality 67. A limit of 5 KB forced the quality down to 9 of 100, and the tool warned about visible blocks. If that happens and the form allows it, lower the DPI: at 200, the same 5 KB left room for quality 21.

A KB is counted as 1000 bytes here, the stricter of the two definitions, so a file that passes on this page should not fail because a website counts in 1024s.

## Small photos and official rules

It cannot add detail. Ask for A4 at 300 DPI from a 1200 × 900 photo and you get 2480 × 3508 pixels, with a note that the photo holds only about 77 DPI of real detail at that size.

It also does not check official photo rules. The United Kingdom asks for printed passport photos 35 mm wide and 45 mm high, Canada for 50 × 70 mm and the United States for 2 × 2 inches, and each has its own rules about head size and background. Read those first, then use this page for the measurements.

If the print still comes out wrong, look in the print dialog for "Fit to page" and set the scale to 100%.`,
	features: [
		"Takes centimeters, millimeters, inches or pixels, and converts the numbers when you switch the unit",
		"Buttons for 3.5 × 4.5 cm, 2 × 2 inch, 5 × 7 cm, 10 × 15 cm, A4 and other common sizes",
		"72, 96, 150, 200, 300 or 600 DPI, or any whole number from 72 to 1200",
		"Writes the chosen DPI into the JPG or PNG, so other programs show the right size in cm",
		"Four ways to handle a photo with another shape: crop, white bars, keep proportions or stretch",
		"Optional limit in KB that picks the best JPG quality that fits",
		"Warns when the photo has to be enlarged and says how much real detail it holds",
	],
	howToUse: {
		name: "How to resize an image in cm",
		steps: [
			{ name: "Choose the photo", text: "Drop it on Choose a photo or signature, or press the area to browse. JPG, PNG, WebP and HEIC work." },
			{ name: "Enter the size on paper", text: "Type Width and Height, or press a button such as 3.5 × 4.5 cm. Change Unit if you were given mm or inches." },
			{ name: "Set the DPI", text: "Leave Resolution (DPI) at 300 for print, or pick the value your form asks for. Other… lets you type one." },
			{ name: "Fix the framing", text: "With Crop the edges, move the slider until the right part of the photo is kept. Add a KB limit if the form has one." },
			{ name: "Check and download", text: "Compare Prints at and File size in the Result panel with what you need, then press Download JPG or Download PNG." },
		],
	},
	faqs: [
		{ question: "How many pixels is 3.5 × 4.5 cm?", answer: "At 300 DPI it is 413 × 531 pixels, at 200 DPI 276 × 354, and at 600 DPI 827 × 1063. Without a DPI the question has no single answer." },
		{ question: "How do I resize an image in cm without losing quality?", answer: "Make it smaller, not larger, and leave the KB limit empty. Choose PNG if you want no compression at all; the file will be bigger." },
		{ question: "Why does my photo look huge on screen after I set it to 3.5 cm?", answer: "Screens ignore the DPI and draw the pixels. The cm size applies when you print it or place it in a document." },
		{ question: "Can I resize a signature in cm?", answer: "Yes. Choose the signature scan, type the size, for example 3.5 × 1.5 cm, and pick Add white bars if you do not want any stroke cut off." },
		{ question: "Which DPI should I use for an online form?", answer: "Use the one in the instructions. If they give only cm, 200 or 300 DPI are both reasonable, and 200 makes it easier to stay under a small KB limit." },
		{ question: "Can I type 3,5 with a comma?", answer: "Yes, 3,5 and 3.5 are read as the same number." },
		{ question: "Does the saved photo keep the location from my phone?", answer: "No. The photo is redrawn from its pixels, so the camera details and GPS position of the original are not copied into the new file." },
	],
	seoDescription: "Resize a photo to an exact size in cm, mm or inches at 72 to 1200 DPI. The DPI is saved inside the JPG or PNG, and you can set a limit in KB.",
};
