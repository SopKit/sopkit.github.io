import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Divide pixels by DPI to get inches: a 3000 × 2000 pixel photo at 300 DPI prints at 10 × 6.67 inches, or 25.4 × 16.9 cm. The calculator has three tabs, one for each thing you might not know: the print size, the pixels, or the DPI.

## I have a picture. How large can it go?

Open Print size and enter the width and height in pixels. The panel below the result shows the same picture at six densities. For the photo above it runs from 10 × 6.67 in at 300 DPI to 20 × 13.33 in at 150 and 41.67 × 27.78 in at 72.

## I have a frame or a page. How many pixels do I need?

Open Pixels and choose the paper. A full A4 page takes 2,480 × 3,508 pixels at 300 DPI and 1,240 × 1,754 at 150. For anything not on the list, type the size in inches, centimeters or millimeters.

## I have both. Will it look good?

Open DPI. Pictures rarely have the same shape as the paper, so you may see two numbers. The 3000 × 2000 photo on 8 × 10 inch paper gives:

- 250 DPI if it fills the sheet and the ends are cut off.
- 300 DPI if the whole picture shows and two borders stay white.

An 800 × 600 picture on the same paper only reaches 75 DPI, and the page warns you that pixels can show.

## How much is enough

300 DPI is a habit from magazines and photo prints read at arm's length or closer. What matters is distance. Eyes with 20/20 vision separate details of about one arcminute, so 300 DPI looks smooth from 29 cm and 150 DPI from 58 cm. A poster seen from two meters needs far less. The Looks sharp from row does that sum for your own number.

## The DPI tag inside a file

Changing 72 to 300 in an image editor without resampling adds no detail. It is a note to the printer about size, and the pixels stay as they were. If a print shop rejects a file for being 72 DPI, compare its pixel size with the paper before you change anything.`,
	features: [
		"Finds print size, required pixels or actual DPI, depending on the tab",
		"Works on both sides of the picture, not on one measurement",
		"Paper list with A sizes and photo prints, plus custom sizes in in, cm or mm",
		"Separate results for filling the paper and for showing the whole picture",
		"Viewing distance at which the print looks sharp",
		"Turns the paper when the picture is landscape, and says so",
	],
	howToUse: {
		name: "How to check a picture before printing",
		steps: [
			{ name: "Choose what to find", text: "Tap Print size, Pixels or DPI." },
			{ name: "Enter the picture", text: "Type Image width (px) and Image height (px). Your file manager lists them under the file's details." },
			{ name: "Enter the paper", text: "In Pixels and DPI, pick a Print size from the list or type Print width and Print height." },
			{ name: "Read the result", text: "Compare Looks sharp from with the distance people will stand at." },
		],
	},
	faqs: [
		{ question: "How many pixels is A4 at 300 DPI?", answer: "2,480 × 3,508 pixels, which is 8.7 megapixels." },
		{ question: "Can I print a 12-megapixel phone photo at A4?", answer: "Yes. A 4032 × 3024 photo is about 13.4 × 10.1 inches at 300 DPI, larger than A4." },
		{ question: "Is DPI the same as PPI?", answer: "Strictly, PPI counts image pixels per inch and DPI counts ink dots, of which a printer lays several per pixel. Print shops say DPI for both, and so does this page." },
		{ question: "What DPI do I need for a large poster?", answer: "150 is plenty for a poster read from about 60 cm, and 100 is enough from about 90 cm. A 60 × 90 cm poster at 150 DPI needs 3,543 × 5,315 pixels." },
		{ question: "Does this tool resize my image?", answer: "No. It only does the arithmetic, so you do not have to open the file. Use an image resizer to change the pixels." },
	],
	seoDescription: "Work out print size from pixels, pixels needed for A4 or a photo print, or the real DPI on paper. 3000 × 2000 at 300 DPI prints at 10 × 6.67 inches.",
};
