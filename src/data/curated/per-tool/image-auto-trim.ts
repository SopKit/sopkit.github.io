import type { ManualToolContent } from "../../tool-manual-content";

// The tolerance figures were measured with this tool on one 400 x 300 px shape
// saved with a white margin, once as PNG and once as JPG at quality 88.
export const content: ManualToolContent = {
	whatItIs: `Trim the empty edges off an image: the transparent padding around a logo, or the white margin around a scan, chart or product photo. The tool finds the first row and column on each side that is not empty and cuts there, so you do not have to line up a crop by eye.

A 600 × 400 PNG logo with clear space all round came out as 300 × 200, exactly the size of the drawing. An 800 × 600 picture with a white margin came out as 400 × 300.

## How it decides what is empty

On Automatic it checks for transparent edges first. If there are none, it looks at the four corners, takes the color that most of them share, and treats rows and columns of that color as margin. It works for black, gray or colored margins as well as white ones. You can also force one of the two methods under Trim.

Only the outside is removed. White areas inside the picture stay, even when they are as large as the margin.

## Tolerance, and why JPG needs it

A margin that looks white in a JPG usually is not. Compression leaves faint specks around every shape, a few steps away from pure white, and a trim that insists on an exact match stops at the first speck.

We saved one 400 × 300 shape with a white margin as a JPG and trimmed it at several settings:

- Tolerance 10: 415 × 310, so a ring of specks stayed
- Tolerance 16: 400 × 301
- Tolerance 20 and above: 400 × 300, correct

That is why the setting starts at 20 on a scale of 0 to 254. Lower it to 0 for a clean PNG with pale details at the edge that must survive. Raise it for a scan of gray or yellowed paper, a little at a time: if it is too high, a light shadow or a pale object at the edge counts as margin and is cut.

## Leave some air

Keep a margin adds back a number of pixels on every side, taken from the original picture. With 20, the 300 × 200 logo above is saved as 340 × 240. It never adds more than the picture had.

## When nothing is trimmed

The tool says so and does not hand you an unchanged copy. The usual cause is an edge that is not one color: a photo background with a gradient, a dark scanner line down one side, or a thin frame. Crop the line or frame away first, then trim.

A drop shadow around a logo is partly transparent and still counts as picture. At a tolerance of 20 its faintest outer part is ignored, which cuts closer without a visible change.`,
	features: [
		"Removes transparent padding or a margin of one solid color",
		"Works out the margin color from the corners, so black and colored edges work too",
		"Adjustable tolerance for JPG specks and scanned paper",
		"Can leave an even margin of any number of pixels",
		"Keeps the file format of the picture and tells you when there is nothing to trim",
	],
	howToUse: {
		name: "How to trim the edges of an image",
		steps: [
			{ name: "Open the picture", text: "Drop one file on the upload area." },
			{ name: "Leave Trim on Automatic", text: "Choose Transparent edges or White or single-color edges only if the automatic choice was wrong." },
			{ name: "Press Trim edges", text: "The new width and height appear under the preview." },
			{ name: "Adjust if needed", text: "Specks left at the edge: raise Tolerance. Part of the picture lost: lower it. For breathing room, set Keep a margin." },
		],
	},
	faqs: [
		{ question: "How do I remove the white space around an image?", answer: "Open it and press Trim edges. A white margin is recognized from the corners and cut on all four sides." },
		{ question: "How do I crop a transparent PNG to its contents?", answer: "The same way. Transparent edges are checked first, and the saved PNG stays transparent." },
		{ question: "Does it remove a white background?", answer: "No. It cuts away margins in straight lines, so the picture stays a rectangle. White next to the subject needs a background remover." },
		{ question: "Will the rest of the image change?", answer: "In a PNG, no pixel inside the new edge is altered. A JPG has to be compressed again when it is saved, at a high quality setting." },
		{ question: "Can I trim many images at once?", answer: "No, one at a time, because the right tolerance differs from picture to picture." },
		{ question: "Why did it cut into my logo?", answer: "Pale parts at the edge were close enough to the margin color to count as empty. Lower the tolerance, or keep a few pixels of margin." },
	],
	seoDescription: "Cut transparent padding or a white margin off an image automatically. Adjustable tolerance for JPG specks, and an even margin if you want one.",
};
