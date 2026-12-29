import type { ManualToolContent } from "../../tool-manual-content";

// Sizes below were produced by the tool from a 1200 x 900 px and a 300 x 400 px photo.
export const content: ManualToolContent = {
	whatItIs: `Add a border to a photo by choosing a width and a color. The border goes around the picture and not over it, so nothing is covered and the file grows by the width of the border on each side.

The page starts with a white border of 5%. On a 1200 × 900 photo, 5% of the shorter side is 45 pixels, and the framed picture measures 1290 × 990.

## Percent or pixels

A percentage gives photos of different sizes the same look, because the border grows with the picture. That is the better choice for a set. Pixels give an exact width. Use them when a template asks for one, or when all the photos have the same dimensions.

## Turning a photo into a square without cropping

Finished shape adds extra border on two sides until the picture has the proportions you want. A tall photo of 300 × 400 with a 100-pixel border becomes 600 × 600 when you pick Square 1:1: 100 pixels above and below, 150 left and right. Nothing of the photo is cut off.

This is how to post a whole landscape photo in a portrait feed, or give a row of mixed photos one common outline. The choices are 1:1, 4:5, 9:16 and 16:9.

## Lines and shadows

- An inner line is a thin stroke around the photo, between it and the border. With a white border, a dark line of 2 to 6 pixels stops a bright sky from running into the frame.
- The drop shadow makes the photo look as if it lies on the border. It needs space: under a border of about 4%, part of the shadow is cut off.

Two passes give a double frame. Add a narrow dark border, download the result, then open that file and add a wide white one.

## For prints

A shop that prints on fixed paper sizes may trim a little from each edge, and a narrow border shows that at once because one side ends up thinner. Make it wide enough that a small loss does not matter, or ask the shop for a print without trimming.

A border in the file uses up part of the paper. On a 10 × 15 cm print, a 5% border takes about half a centimeter on every side.

## What this tool does not have

There are no wooden frames, torn edges or patterns, only solid colors. The saved format is JPG unless you change it; choose PNG for screenshots and graphics with sharp text.`,
	features: [
		"Border width as a percentage of the photo or in exact pixels",
		"Any color, from the picker or as a hex code",
		"Extends the border to 1:1, 4:5, 9:16 or 16:9 without cropping the photo",
		"Optional inner line with its own width and color, and an optional drop shadow",
		"Frames several photos at once with the same settings",
		"Saves as JPG by default, with other formats and a quality setting",
	],
	howToUse: {
		name: "How to add a border to a photo",
		steps: [
			{ name: "Add one or more photos", text: "Drop them on the upload area. All of them get the same frame." },
			{ name: "Set the border", text: "Enter Border width, choose percent or pixels under Width is in, and pick the Border color." },
			{ name: "Pick a shape", text: "Leave Finished shape on Same border on every side, or choose a ratio to fill the picture out to it." },
			{ name: "Add extras", text: "Enter a number in Inner line, or switch on Drop shadow behind the photo." },
			{ name: "Create and save", text: "Press Add border, check the preview and press Download." },
		],
	},
	faqs: [
		{ question: "How do I add a white border to a picture?", answer: "Choose the picture and press Add border. White at 5% is already set; raise the number for a wider frame." },
		{ question: "Does the border cover part of my photo?", answer: "No. The picture gets larger instead, by the border width on each side." },
		{ question: "How do I make a rectangular photo square without cropping?", answer: "Set Finished shape to Square 1:1. The two shorter sides get more border until the result is square." },
		{ question: "How wide should a border be?", answer: "Between 3% and 8% of the shorter side reads as a frame. At 10% to 20% it looks like a mat around a print." },
		{ question: "Can I add a border to a transparent PNG?", answer: "Yes. The border color also fills the transparent parts, so the result has a solid background." },
		{ question: "Can I use two border colors?", answer: "The inner line gives you a second color next to the photo. For wider bands, frame the photo, then frame the saved file again." },
	],
	seoDescription: "Add a border around a photo in any color, in percent or pixels. Pad it to a square or 4:5 without cropping, and add an inner line or shadow.",
};
