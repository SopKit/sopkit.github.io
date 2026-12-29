import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Twenty photo effects in one place: choose one from the list, set its amount, and press Apply effect. Use this page to try things out. When an effect has its own page here, such as halftone, sketch or duotone, that page offers more settings.

## All twenty, by purpose

Two tones and few colors
- Threshold: pure black and white. Amount is the cutoff, 50% means the middle gray.
- Posterize: flat color steps, set by Posterize: levels.
- Duotone: shadows and highlights in two colors of your choice.
- Pixel art: big square blocks, set in pixels.
- Halftone: black dots on white, spaced by the same block size.

Lines and relief
- Edges: white outlines on black.
- Sketch: gray pencil strokes on white paper. Amount sets the darkness.
- Emboss: the picture as a gray relief. Flat areas become gray 128, edges turn light or dark as if lit from the top left.
- Sharpen: more contrast on fine edges.

Color
- Grayscale and Sepia: classic monochrome, brown at the amount you set.
- Warm: a fixed golden cast.
- Tint: one color washed over the picture. At 50% half of the original color remains, at 100% only shades of the tint.
- Hue shift: every color moves along the color wheel. 50% is half a turn, so red becomes a dark cyan.
- Gamma: lighter or darker middle tones.
- Invert: the negative, always complete.
- Solarize: inverts only what is brighter than the amount.

Atmosphere
- Vignette, Grain and Blur: dark corners, film noise, softness. At 50%, Blur has a radius of 12.5 pixels.

## Solarize, step by step

This one surprises people. With the amount at 50%, the limit is 127.5. A channel value of 100 stays 100, but 200 becomes 55. Take the brown (200, 100, 50): only its red is above the limit, so it turns into (55, 100, 50), a dark green. Bright skies become dark, shadows stay as they are, and an outline seems to run where the two meet. A low amount inverts nearly everything, and at 100% nothing changes.

## Using emboss for more than decoration

Emboss shows where brightness changes, not how high something is. A dark print on flat paper looks as raised as a real coin. It is useful as a texture: place the gray result over the photo in an editor with the Overlay or Soft light mode, where gray 128 is close to invisible and only the relief shows. As a height map for engraving or 3D printing it is the wrong picture, because those need brightness that stands for depth.

## Combining effects

Each run starts from the file you loaded, so effects do not add up by themselves. To combine two, download the first result and load it again. Do color first, then lines or dots, then grain. For Threshold, Posterize, Halftone and Pixel art choose PNG as the format, because JPG puts faint gray noise around hard edges.`,
	features: [
		"20 effects from one list, including emboss, tint and solarize",
		"Settings are labeled with the effect they belong to",
		"Two free colors for Duotone and one for Tint",
		"Several images at once with the same effect",
		"Effects are calculated pixel by pixel at full size",
		"PNG, JPEG, WebP or the original format",
		"Message with the allowed range when a number does not fit",
	],
	howToUse: {
		name: "How to apply an effect to a photo",
		steps: [
			{ name: "Load a photo", text: "Drop it on the Images box. Add more to treat them alike." },
			{ name: "Choose the effect", text: "Open the Effect list. Only the settings of that effect are shown." },
			{ name: "Set its values", text: "Change Amount (%) or the other fields that appear for the effect. Some effects, such as Grayscale, have none." },
			{ name: "Apply and compare", text: "Press Apply effect. Change the effect and press again to compare, the original file is never altered." },
		],
	},
	faqs: [
		{ question: "What does the solarize effect do?", answer: "It inverts the bright parts of a picture and leaves the dark parts alone, which gives a half-negative look known from darkroom experiments." },
		{ question: "How do I tint a photo with one color?", answer: "Choose Tint, set Tint: color and start with an amount of 30 to 50%. It changes a photo to shades of one color and does not add natural colors to an old black-and-white picture." },
		{ question: "Why did the picture not change when I moved a setting?", answer: "The settings are read when you press Apply effect, so press it again after a change. Effects without an Amount, such as Grayscale, Invert or Warm, always give the same result." },
		{ question: "Can I use two effects together?", answer: "Yes, one after the other. Save the first result and load that file for the second effect." },
		{ question: "Which effect works for a stencil or logo?", answer: "Threshold for two tones, Edges for outlines. Save both as PNG." },
		{ question: "Can I use the results commercially?", answer: "The effects add no rights of ours. You still need the rights to the photo itself." },
	],
	seoDescription: "Try 20 photo effects on one page: sketch, halftone, duotone, emboss, solarize, tint, pixel art and more. Each setting is explained with what it changes.",
};
