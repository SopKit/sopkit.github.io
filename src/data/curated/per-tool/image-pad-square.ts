import type { ManualToolContent } from "../../tool-manual-content";

// Sizes are from a 1200 x 900 px photo run through each fill.
export const content: ManualToolContent = {
	whatItIs: `Make a photo square without cropping it. The picture stays whole and at its own size in the middle, and the empty space above and below, or left and right, is filled with nothing, a color or a blurred copy of the photo.

The square is as large as the longer side. A 1200 × 900 photo becomes 1200 × 1200 with 150 pixels added at the top and at the bottom. No pixel of the photo is scaled, so it stays exactly as sharp as before.

## Three ways to fill the space

Transparent is for logos, stickers and product cut-outs that will sit on a page or a slide. The file has to be PNG or WebP for that; a JPG is turned into a PNG.

Solid color is for shops and forms that ask for a white background. White is set at the start, and any hex code works.

Blurred photo enlarges the picture until it covers the square, blurs it strongly and puts the sharp original on top. This is the look many people use for landscape photos in a square feed. It is best with plain skies and backdrops, while a photo with one bright object near the edge gets a glowing patch there.

## Breathing room

Extra space around adds a margin on all four sides, given as a share of the finished square. With 10%, the same photo came out at 1500 × 1500: 150 pixels left and right, and 300 above and below. Marketplaces often want the product to fill a certain part of the frame. For a product that should fill 80% of the width, use 10%, since the margin counts on both sides.

## Pad or crop?

Pad when everything in the picture matters: a poster, a group with people at the edges, a wide product, a screenshot. Crop when the main subject is small and centered, because padding makes it look even smaller in a feed. The Image Cropper has a 1:1 frame for that.

If a site asks for a square of a set size, such as 1000 × 1000, pad first and then bring the file to that size in the Image Resizer.`,
	features: [
		"Keeps the whole picture at its original resolution",
		"Fills the added space with transparency, a color or a blurred copy",
		"Optional margin of up to 40% on every side",
		"Handles portrait, landscape and mixed batches",
		"JPG, PNG and WebP output, with JPG kept as JPG when no transparency is involved",
	],
	howToUse: {
		name: "How to make a picture square",
		steps: [
			{ name: "Add pictures", text: "Each one gets a square that fits its own longer side." },
			{ name: "Choose the fill", text: "Pick Transparent, Solid color or Blurred photo under Fill the space with." },
			{ name: "Add a margin", text: "Enter a percentage in Extra space around if the picture should not touch the edge." },
			{ name: "Create", text: "Press Make square and download the result." },
		],
	},
	faqs: [
		{ question: "How do I fit a whole photo on Instagram without cropping?", answer: "Make it square here with a color or the blurred photo, then upload the square. The app has nothing left to cut." },
		{ question: "Will padding stretch my photo?", answer: "No. Its proportions and pixels stay the same, and only the canvas around it grows." },
		{ question: "Can I pad to 4:5 or 16:9 instead?", answer: "This page only makes squares. Add Border to Photo can extend a picture to 4:5, 9:16 and 16:9." },
		{ question: "Why is my JPG now a PNG?", answer: "Transparent was selected, and JPG cannot store that. Choose a color or the blurred photo to keep JPG." },
		{ question: "What happens to a picture that is already square?", answer: "It stays as it is unless you add extra space." },
	],
	seoDescription: "Turn any photo into a square without cropping. The added space can be transparent, a color or a blurred copy, and the photo keeps its full size.",
};
