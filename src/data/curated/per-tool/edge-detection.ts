import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Edge detection turns a picture into its outlines: every place where brightness changes sharply becomes a bright line, and flat areas go black. Drop a photo or drawing in, press Find edges, and save the result as a PNG with white lines, black lines, or black lines on nothing.

## The Sobel filter in plain numbers

For each pixel the tool looks at the eight neighbors. It subtracts the left column from the right column to measure change from side to side, and the top row from the bottom row to measure change up and down. The middle neighbor counts double. The two results are combined with the Pythagorean theorem, and the outcome is scaled so that a hard step from black to white gives 255.

You can follow it with two flat colors. Pure red has a brightness of 54 on a scale to 255 and pure green has 182, using the standard weights for how bright each color looks. Where they meet, the difference is 128. At an edge brightness of 100%, the tool draws exactly 128 on the two pixels beside the border and 0 everywhere else. At the default of 200%, the same line is 255, full white.

This also shows the main weakness. Two colors with the same brightness have no edge between them, however different they look to you.

## Getting clean lines

- Lines too faint: raise Edge brightness (%) to 300 or 400.
- Dots and texture everywhere: raise Ignore edges weaker than (0-255). Try 20 first, then 40. The number is compared before the brightness setting is applied, so the two do not disturb each other.
- Grain in the photo: blur it slightly before you load it here. Sobel cannot tell noise from detail.
- Lines two pixels wide: this is normal for the method, because a border affects the pixels on both sides of it.

## Which style to choose

- White lines on black is the usual view in image processing courses and papers.
- Black lines on white looks like a pencil sketch and prints well.
- Black lines, transparent background can be laid over the original photo or a colored shape in any design program.

## Common uses

Teachers use it to show what a convolution does. Makers use the black-on-white version as a template for tracing, embroidery or engraving. Developers compare it with their own code, for which the definition above and the behavior at the frame help: the outer row and column are repeated, so the edge of the picture itself does not produce a line.

The output is made of pixels, not vector paths. To cut or scale the lines without limit, run the result through an image tracer afterwards. The tool also does not thin lines or connect gaps, as the Canny method does.`,
	features: [
		"Real 3 × 3 Sobel operator on brightness, in both directions",
		"White lines on black, black lines on white, or black lines on a transparent background",
		"Edge brightness from 10% to 1000%",
		"Cut-off that removes weak edges before they are brightened",
		"No false line around the frame of the picture",
		"PNG output at the original size",
	],
	howToUse: {
		name: "How to get the outlines of an image",
		steps: [
			{ name: "Load an image", text: "Drop it on the Image box or paste it. High contrast pictures work best." },
			{ name: "Choose the lines", text: "Pick a style under Lines. For a sketch look, take Black lines on white." },
			{ name: "Run it once", text: "Press Find edges with the default values and look at the preview." },
			{ name: "Adjust", text: "Raise the ignore value to remove texture, or the edge brightness to bring out faint lines, and run again." },
		],
	},
	faqs: [
		{ question: "What is the difference between Sobel and Canny edge detection?", answer: "Sobel gives the strength of the edge at every pixel, so lines are soft and some are thick. Canny starts from such a result, thins it to one pixel and keeps only connected lines." },
		{ question: "Why is an edge I can see missing in the result?", answer: "The two sides probably have nearly the same brightness, for example a mid red beside a mid green. Change the contrast or colors of the picture first." },
		{ question: "Can I turn a photo into a coloring page with this?", answer: "Yes, with Black lines on white and an ignore value around 30. Simple photos with a plain background give the cleanest pages." },
		{ question: "How are transparent images handled?", answer: "Transparent areas count as white paper. A dark logo on a transparent background therefore gets a clear outline." },
		{ question: "Does it work on color directly?", answer: "It first reduces the picture to brightness and measures that. Edges that exist only in hue are not found." },
	],
	seoDescription: "Turn a photo into outlines with a Sobel filter. Choose white, black or transparent output and cut off weak edges to remove texture. Saves a PNG.",
};
