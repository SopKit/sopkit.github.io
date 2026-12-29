import type { ManualToolContent } from "../../tool-manual-content";

// Shape counts are from a 600 × 300 px logo with a clear background and a 640 × 480 px drawing with a gradient.
export const content: ManualToolContent = {
	whatItIs: `Turn a PNG or JPG logo into an SVG made of real shapes. The vectorizer reduces the picture to a few colors, follows the outline of each colored area and writes the outlines as paths that stay sharp at any size.

## Where it works, and where it does not

It is made for flat graphics: logos, icons, stamps, signatures, cartoons, black and white drawings. It is the wrong tool for photos. A photo becomes a patchwork of color islands, often in a file larger than the original.

Two of our own files show the difference. A logo with three colors, a ring, a triangle, a door and a stroke, became 4 shapes in 3 colors and a file of about 1.3 KB. A drawing with a soft gradient became 30 shapes in 8 colors, and the smooth background had turned into large plain patches. That is what tracing does to gradients, and more colors only make the patches smaller.

## How many colors?

Set Colors, at most to the number you can count in the logo. The default of 8 suits most. The smooth edges of a picture contain in-between shades, and traced one by one they would leave hundreds of slivers around each shape. The page recognizes shades that occur only along edges and folds them into the colors next to them. Our logo would have had 224 shapes without this step.

## Small details

Leave out outlines shorter than removes specks and dust. Raise it for a scan, lower it to 0 if dots or thin letters go missing. Very small text never survives; set it again in a font once you have the SVG.

Trace at this size sets how closely the outlines are followed. The default of 720 pixels is quick. If curves look a little angular, go up to 1600, provided that your picture has that many pixels. A larger, cleaner source helps more than any setting.

## Transparency

Clear areas stay empty. A pixel is either in or out, with the border at half opacity, so shadows and glows get a hard edge.

## After tracing

The SVG opens in Inkscape, Illustrator, Figma or a text editor, and each color can be changed there. Neighboring shapes touch without overlapping, and at some zoom levels a hairline may show between them. It goes away if you give the shapes a thin outline in their own color.

A traced logo is a good copy, not the original. If a designer made it, ask for the SVG, EPS or PDF first.`,
	features: [
		"Writes an SVG with filled paths, not a picture inside an SVG",
		"Reduces the picture to between 2 and 64 colors",
		"Folds the in-between shades of smooth edges into the main colors",
		"Keeps transparent backgrounds empty",
		"Drops specks below a length you set",
		"Shows the number of shapes and colors in the result",
	],
	howToUse: {
		name: "How to convert an image to a vector",
		steps: [
			{ name: "Add the picture", text: "Take the largest and cleanest version you have. PNG is better than JPG." },
			{ name: "Set the colors", text: "Enter the number of colors in the logo under Colors, at most." },
			{ name: "Press Trace the picture", text: "Look at the preview and at the number of shapes. Fewer shapes are easier to edit." },
			{ name: "Adjust and download", text: "Change one setting at a time, trace again, and save the SVG when it looks right." },
		],
	},
	faqs: [
		{ question: "Can I vectorize a photo?", answer: "You can, but the result is a poster-like picture with flat patches. For printing a photo in large, use the photo itself." },
		{ question: "Is this the same as converting PNG to SVG?", answer: "Some converters only wrap the PNG in an SVG file, and it stays blurry when enlarged. Here the shapes are traced, so the edges are real curves and lines." },
		{ question: "Why are the letters in my logo uneven?", answer: "They were too small in the source. Use a larger picture, or replace the text with a real font in a vector editor." },
		{ question: "Can I use the SVG for a cutting machine?", answer: "Usually yes, with few colors, because each color becomes its own shapes. Check in the machine's software that no tiny pieces are left over." },
		{ question: "Does it make the picture sharper?", answer: "It gives clean edges at any size, but it cannot add detail that the pixels do not show." },
	],
	seoDescription: "Trace a PNG or JPG logo into an SVG with real shapes. Choose up to 64 colors, drop specks and keep clear backgrounds. Made for flat art, not photos.",
};
