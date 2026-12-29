import type { ManualToolContent } from "../../tool-manual-content";

// Square counts and sizes are from a 1200 x 900 px photo at the starting setting.
export const content: ManualToolContent = {
	whatItIs: `Pixelate a whole picture, or only the parts you mark, by turning it into a mosaic of single-colored squares. Move one slider to set how coarse it gets and download the result at the original size.

The page suggests a square size that suits the picture. For a 1200 × 900 photo it is 23 pixels, which gives a mosaic of about 52 by 39 squares: enough to recognize a landscape, too little to read a sign.

## How the squares get their color

Each one takes the average of all the pixels it covers. Simpler programs pick one pixel and paint the square with it, and then a single bright dot can color a whole block. Averages look calmer and closer to the photo.

## Retro and game graphics

For an 8-bit look, choose a subject with a clear outline and strong colors, crop close, and raise Square size until the shape only just holds together. Faces work at 16 to 24 squares across, objects with less.

The download still has the full number of pixels, so a square of 23 is made of 529 equal ones. If you need a real small sprite, shrink the result in the Image Resizer to one pixel per square. To reduce the number of colors as well, run it through the Image Palette Reducer.

Save as PNG for this purpose. JPG blurs the straight edges between the squares slightly.

## Hiding a face

Switch to Parts of it and drag over the face. What counts is the number of squares across it, not their size in pixels: with fewer than 6, people who do not know the person will not recognize the face. Friends may still do so from hair, clothes and place.

## Do not use it on writing

Pixelated letters and digits can be worked out. The font is usually easy to guess, and a program can test every combination until its squares look the same as yours. For text and numbers draw a solid box in Blur & Redact instead.`,
	features: [
		"Whole picture or several marked areas",
		"Square size from 2 to 200 pixels",
		"True averages for each square, with no stray pixels",
		"A starting size that fits the resolution of the photo",
		"Full-size output in the format of the original",
	],
	howToUse: {
		name: "How to pixelate an image",
		steps: [
			{ name: "Open the picture", text: "It appears pixelated at once, with a suggested square size." },
			{ name: "Choose the part", text: "Stay on Whole picture, or select Parts of it and drag over what should be covered." },
			{ name: "Set the size", text: "Move Square size until it looks right." },
			{ name: "Download", text: "Press Download picture. The name of the file ends in -pixelated." },
		],
	},
	faqs: [
		{ question: "Can a pixelated photo be turned back?", answer: "Not into the original, since the details are gone. Programs that sharpen faces invent plausible ones. Short pieces of text are different and can often be guessed correctly." },
		{ question: "How do I pixelate only a face?", answer: "Select Parts of it and drag a box around the face. Add another box for each further person." },
		{ question: "Why is the last row of squares thinner?", answer: "The picture cannot be divided evenly by that number. Choose a size that goes into both sides, for example 20, 25 or 30 for 1200 × 900." },
		{ question: "Which size gives a pixel art look?", answer: "Divide the width of the picture by the number of squares you want. For 64 squares across a 1280 pixel picture, enter 20." },
		{ question: "Does pixelating make the file smaller?", answer: "As a PNG yes, often by a lot, because large areas have one color. As a JPG the difference is smaller." },
	],
	seoDescription: "Turn a photo, or only a face in it, into a mosaic of squares from 2 to 200 px. Full-size output, and a warning on why text needs a solid box.",
};
