import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Posterizing cuts the smooth tones of a photo down to a few flat steps, so it looks like a screen print or an old poster. Enter the number of Levels, press Posterize, and save a PNG with clean, solid areas of color.

## What the number of levels means

The setting counts steps per channel, not colors in total. Red, green and blue are each rounded to the nearest step, and the three combine. With 4 levels each channel can only be 0, 85, 170 or 255. That allows 4 × 4 × 4 = 64 colors.

A photo rarely uses them all. Our 512 × 512 test portrait came out like this:

- 2 levels: 8 colors, very hard
- 3 levels: 17 colors
- 4 levels: 31 colors, the default
- 8 levels: 138 colors, the steps are visible only in skies and skin

If you need an exact total, such as 6 colors for a paint-by-numbers sheet, use a palette reducer. It picks the best colors for that photo. Posterizing uses fixed steps, and that is why its colors look bold and a little wrong: a beige wall can turn half pink, half gray.

## Gray steps for stencils

Choose Shades of gray under Reduce to get layers instead of colors. With 3 levels the picture has black, one middle gray and white. Cut the black as one stencil and the gray as another, and you have a two-layer spray design. With 4 levels you get three layers. For a single layer, a black-and-white threshold is the better tool.

## Getting flatter shapes

Small specks appear where a tone sits right between two steps and noise pushes pixels to either side. To avoid them:

- Blur the photo by 1 or 2 pixels first.
- Raise the contrast, so fewer areas lie between two steps.
- Shrink a large phone photo to the size you need. That averages the noise away.

## About the file

The output is always PNG. JPG compression would add faint in-between colors along every edge and undo the point of the effect. Flat areas also compress well: the test portrait took 91 KB at 4 levels and 47 KB in four grays. To cut vinyl or scale the shapes without limit, trace the PNG into vector paths afterwards.`,
	features: [
		"2 to 32 levels per color channel",
		"Gray mode for layered stencils and screen prints",
		"PNG output without compression noise at the edges",
		"Steps are evenly spaced from pure black to pure white",
		"Same width and height as the source",
		"Several images can share one setting",
	],
	howToUse: {
		name: "How to posterize a photo",
		steps: [
			{ name: "Load a picture", text: "Portraits and objects on a plain background give the clearest shapes." },
			{ name: "Enter the levels", text: "Start with 4. Use 2 or 3 for a harder poster look." },
			{ name: "Choose color or gray", text: "Red, green and blue separately keeps color. Shades of gray is for stencils." },
			{ name: "Posterize and save", text: "Press Posterize and download the PNG." },
		],
	},
	faqs: [
		{ question: "How many levels should I use for a poster look?", answer: "Three to five. Below that, faces break up. Above eight, most people see only a photo with banding." },
		{ question: "Why are there strange colors in the background?", answer: "Each channel is rounded alone, so red may round up while blue rounds down. Try one level more or less, or use Shades of gray." },
		{ question: "What is the difference between posterize and threshold?", answer: "Threshold is the extreme case with two tones, black and white. Posterize keeps several steps and can keep color." },
		{ question: "Can I use the result for a T-shirt print?", answer: "Yes, as a design with flat areas. For screen printing with separate inks, use the gray mode or a palette with a fixed number of colors." },
		{ question: "Is banding in a sky the same thing?", answer: "It looks the same and has the same cause, too few steps for a smooth gradient. There it is an error, here it is the aim." },
	],
	seoDescription: "Posterize a photo to 2 to 32 levels per channel, in color or in gray steps for stencils. See how many colors to expect and save a clean PNG.",
};
