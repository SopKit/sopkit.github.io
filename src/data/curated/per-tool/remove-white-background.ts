import type { ManualToolContent } from "../../tool-manual-content";

// Written from BackgroundRemoverTool.tsx (whiteOnly) and color-key.ts. Example figures come from a run in the browser.
export const content: ManualToolContent = {
	whatItIs: `Turn the white around a logo, stamp, chart or drawing into transparency. Add the picture and the white goes at once, including the white trapped inside letters such as O, B and A. Download gives you a PNG at the original size.

## Example: a logo saved from a document

A 600 by 240 pixel PNG with the word BOOK in blue on white came out 92% transparent. The two holes in each O and in the B were clear too, so on a yellow banner the yellow shows through the letters. Seen at eight times its size, the edges had no white fringe.

That fringe is the usual reason a home-made cutout looks bad. The edge of a letter is drawn with pale blue pixels, part letter and part paper. Deleting only pure white leaves those pale pixels behind as a halo. Here each one is worked out as a mix, turned partly transparent and given the letter's own colour.

## White that is not quite white

A scan or a JPG rarely contains pure white. Paper scans as light grey, and JPG compression sprinkles near-white specks around lettering. Colour range decides how much of that counts:

- About 5% suits artwork exported straight from a drawing program.
- The starting value of 12% clears normal scans and JPGs.
- 20% or more removes grey shadows and paper texture, and also starts to eat pastel colours.

If light parts of the design vanish, lower the range first. Soft edge adds a half-transparent band beyond it, which helps with blurred scans and is best at 0 for pixel art.

## When white should stay

Switch off Clear white inside the shape too when the white belongs to the picture: the label on a jar, the eyes of a cartoon, a white shirt. Then only white that reaches the border is removed. White that touches the border and also belongs to the subject cannot be told apart by colour, so a white plate that runs off the edge of the photo goes with the backdrop.

Yellow, pale pink and light grey text on white is another hard case, because it differs from paper by only a few percent. Raise the contrast of the picture first, or trace it again.

## After the download

Keep the PNG. Saving it as JPG brings back a solid backdrop, since JPG has no transparency. If you do need a different solid colour, choose A colour under New background and the tool fills it in for you. For a shaded photo of a signature, use the signature extractor, which compares ink with the paper beside it instead of with white.`,
	features: [
		"Clears white and near-white everywhere, or only where it reaches the border",
		"Opens the holes inside letters, rings and frames",
		"Recalculates outline pixels so logos keep no white halo",
		"Colour range from 1 to 60% for scans, JPGs and shadows",
		"Works on several pictures with the same settings and saves a ZIP",
		"Transparent PNG at the original size, or a JPG on a new colour",
	],
	howToUse: {
		name: "Make a white background transparent",
		steps: [
			{ name: "Add the picture", text: "Drop in a logo, scan or drawing on white." },
			{ name: "Check the result", text: "The squares mark the transparent parts." },
			{ name: "Adjust Colour range", text: "Raise it if grey remains, lower it if pale colours vanish." },
			{ name: "Protect inner white", text: "Switch off Clear white inside the shape too if white areas belong to the picture." },
			{ name: "Download", text: "Press Download to save the PNG." },
		],
	},
	faqs: [
		{ question: "Will it make a JPG transparent?", answer: "Yes, the result is saved as a PNG. JPG files cannot store transparency, so the format has to change." },
		{ question: "Why is there still a grey box around my logo?", answer: "The paper was scanned as grey, not white. Raise Colour range to about 20% until the box goes." },
		{ question: "How do I keep the white parts of my drawing?", answer: "Switch off Clear white inside the shape too. White that is closed in by other colours then stays solid." },
		{ question: "Can it remove a black or coloured background?", answer: "Not on this page. The background remover reads any plain colour from the edge of the picture." },
		{ question: "Does the size of the picture change?", answer: "No, width and height stay the same unless the picture is above 24 megapixels. Use an edge trimmer afterwards if you want the empty border cut off." },
	],
	seoDescription: "Make the white in a logo, scan or drawing transparent, including inside letters, without a pale halo. Adjustable range for grey paper. Saves a PNG.",
};
