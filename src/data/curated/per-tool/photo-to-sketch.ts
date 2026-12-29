import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This tool redraws a photo as a pencil sketch, in gray or in soft colors. Add the photo, press Make sketch, and compare the preview with the original. The defaults suit most portraits, and three numbers let you go from a light outline to a heavy drawing.

## How a photo turns into pencil lines

The program does not recognize faces or objects. It compares each pixel with the average brightness around it. Where a pixel is as bright as its surroundings, it leaves white paper. Where it is darker, it draws, and the bigger the difference, the darker the stroke. Hair, eyes, folds and edges get lines, and smooth walls stay empty.

A small example shows it. A dark area of gray 80 meets a light area of gray 200. Without shading, both areas come out pure white (255), and only the dark side of the border gets a stroke, about gray 145. Shading then puts some tone back: at 25% the dark area becomes 211 and the light one 241, like a soft layer of graphite.

## What to change when it does not look right

- Lines too thin on hair and fur: raise Stroke width from 4 to 6 or 7.
- Too much texture on skin: lower Stroke width to 2 and Stroke darkness to 80%.
- The drawing is pale: set Stroke darkness to 150 or 200%.
- Dark clothes are a gray block: set Shading of dark areas to 0 for lines only.
- It should look like a finished drawing: set shading to 50%.

Stroke width grows with the picture. The same setting looks alike on a small web image and on a 12-megapixel photo, so you can test on a small copy.

## Colored pencil

This style lays the same strokes over a lightened version of the photo's own colors. Bright clothes, flowers and food work well. Dark scenes keep much of their weight and look more like a print than a drawing.

## Photos that make good sketches

Light from one side, a plain background and a sharp face matter more than the camera. A blurred photo has no edges to draw. A busy background, such as leaves, fills the page with strokes, so remove or blur the background first. JPG photos that were compressed several times show their blocks as faint squares.

## What this is not

It is a filter, not an artist. It keeps every proportion of the photo, does not simplify, and does not invent lines. It does not send your picture to an AI service either. For a coloring page with clean outlines and no shading, an edge detection tool with black lines on white is closer to what you need.`,
	features: [
		"Gray pencil or colored pencil",
		"Stroke width that adapts to the size of the photo",
		"Stroke darkness from 20 to 400%",
		"Adjustable shading, down to lines only at 0",
		"Transparent backgrounds become white paper",
		"Saves at the full size of the photo, as JPG, PNG or WebP",
		"Several photos in one go",
	],
	howToUse: {
		name: "How to turn a photo into a pencil sketch",
		steps: [
			{ name: "Choose a photo", text: "Drop it on the Images box. A sharp face in side light works best." },
			{ name: "Pick the style", text: "Pencil for gray, Colored pencil for soft color." },
			{ name: "Make a first version", text: "Press Make sketch with the values as they are." },
			{ name: "Adjust and repeat", text: "Change Stroke width, Stroke darkness or Shading of dark areas and press the button again." },
			{ name: "Save it", text: "Press Download. Choose PNG under Output format for printing." },
		],
	},
	faqs: [
		{ question: "Can I print the sketch and trace it?", answer: "Yes. Set shading to 0 and stroke darkness to 150% or more, so the lines are easy to see on paper." },
		{ question: "Why is my dark photo almost all gray?", answer: "The shading setting adds tone wherever the photo is dark. Lower it, or brighten the photo first." },
		{ question: "Does it use AI?", answer: "No. It is a fixed calculation in your browser: brightness of a pixel divided by the brightness around it." },
		{ question: "Will the person still be recognizable?", answer: "Yes. Every line sits where it is in the photo, so do not use a sketch to make someone anonymous." },
		{ question: "How long does a large photo take?", answer: "A 4000 × 2667 photo took about one second on our test computer. A phone needs longer." },
		{ question: "Can I turn a drawing back into a photo?", answer: "No. The smooth tones are gone from the file." },
	],
	seoDescription: "Turn a photo into a pencil sketch in gray or color. Set stroke width, darkness and shading, and learn which photos draw well. Runs in the browser, no AI.",
};
