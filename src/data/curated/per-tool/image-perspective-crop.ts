import type { ManualToolContent } from "../../tool-manual-content";

// Checked with a 600 × 800 grid photographed (computed) at an angle, with known corners, and measured in the result.
export const content: ManualToolContent = {
	whatItIs: `Straighten something you photographed at an angle: a painting, a sign, a whiteboard, a screen, a shop window, a label. Mark its four corners, and the perspective crop cuts it out and pulls it into a proper rectangle, as if you had stood right in front of it.

## Marking the corners

After you add a photo, the page looks for four strong edges and sets the corners by itself. In our test picture of 1000 × 800 pixels its corners were at most 14 pixels away from the true ones, which left a narrow strip of background. For an exact cut, drag each round handle onto its corner. With the keyboard, tab to a handle and use the arrow keys, with Shift for larger steps.

If nothing suitable is found, for example with a white board on a white wall, the corners start near the borders of the photo and you place them yourself. The corners do not have to be corners of an object. Any four points that form a rectangle in reality will do, such as the lines of a tiled wall.

## Getting the right shape

A photo at an angle hides how long the sides really are. The setting Shape of the result decides:

- Automatic estimates the shape from the way the lines run together. This needs an uncropped photo from a normal camera, taken clearly at an angle. Treat it as an estimate.
- A fixed ratio, such as A4, US Letter, Square, 3:2 or 16:9, is better if you know it. A television is 16:9, and a poster often 2:3.
- Exact size in pixels is for a layout with a fixed frame.

In our test, Automatic made a sheet of 3 to 4 into 723 × 870 pixels, about a tenth too wide. With 3:4 chosen, the result had 723 × 965 pixels, and a circle on the sheet was round again to within 2%.

## What cannot be corrected

Only flat things can be straightened. The curve of a bottle, a wavy sheet or a face stays as it is. A frame that stands out from the wall shows its side, and glare on glass remains. The far end of a very slanted photo has few pixels, so it looks soft after stretching. Taking a second photo from a better place beats any correction.

## For pages of text

To turn several pages into a PDF, use the document scanner on this site. It works with paper sizes and can clean up the background. This page is for everything else, handles one photo at a time and saves a JPG or PNG with sides of up to 4,096 pixels.`,
	features: [
		"Finds the four edges by itself and lets you correct each corner",
		"Handles can be moved with mouse, finger or keyboard",
		"Shapes for A4, US Letter, square and common photo and screen ratios",
		"Estimates the true shape when you do not know it",
		"Exact width and height in pixels for fixed layouts",
		"Shows the straightened picture while you move the corners",
	],
	howToUse: {
		name: "How to fix the perspective of a photo",
		steps: [
			{ name: "Add the photo", text: "Drop it on Choose a photo taken at an angle. JPG, PNG, WebP, HEIC and TIFF work." },
			{ name: "Place the corners", text: "Drag the four handles onto the corners. Find the edges tries again, and Whole photo starts over." },
			{ name: "Choose the shape", text: "Pick the real proportions under Shape of the result, or leave it on Automatic and judge the preview." },
			{ name: "Save", text: "Choose JPG or PNG under Save as and press the Save button, which also shows the size in pixels." },
		],
	},
	faqs: [
		{ question: "How do I straighten a crooked photo of a painting?", answer: "Put the four handles on the corners of the canvas, not the frame, and choose its real proportions. For a canvas of 60 × 90 cm that is 2:3." },
		{ question: "Is this the same as rotating or cropping?", answer: "No. Rotating turns the whole picture and cropping cuts a rectangle out of it. Neither can make lines parallel that run together." },
		{ question: "Why does the result look stretched?", answer: "The shape is wrong. Change Shape of the result from Automatic to a fixed ratio, or enter the exact size." },
		{ question: "Can it fix leaning buildings?", answer: "One flat front, yes: mark a rectangle on the facade, such as a row of windows. Everything outside the four corners is cut away." },
		{ question: "Does the result lose sharpness?", answer: "A little, because the pixels are moved and mixed. The part that was far from the camera loses most." },
	],
	seoDescription: "Straighten a photo taken at an angle by marking four corners. For signs, art, screens and whiteboards, with fixed ratios. Flat objects only, up to 4,096 px.",
};
