import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Gamma correction changes the mid-tones of a picture and leaves pure black and pure white where they are. Enter a value above 1 to brighten the picture or below 1 to darken it, press Apply gamma, and download the result.

## The formula, with numbers

Each red, green and blue value goes through the same curve:

output = 255 × (input / 255) ^ (1 / gamma)

Worked out for a mid-grey of 128:

- Gamma 2.2: 128 becomes 186.
- Gamma 1.4: 128 becomes 156.
- Gamma 1: 128 stays 128.
- Gamma 0.5: 128 becomes 64.

The ends of the scale stay fixed, since 0 to any power is 0 and 1 to any power is 1. Dark tones move most when you brighten. At gamma 2.2, a deep shadow of 16 goes up to 72, more than four times its value, while a light tone of 224 only reaches 240.

## Why not use a brightness slider

A plain brightness control adds the same number to every pixel. Add 58 to the example above, and 128 also becomes 186, but everything over 197 turns white and the detail there is gone. Black becomes grey, so the picture looks foggy. The gamma curve compresses light tones without pushing them past the end.

## When to use which value

- Underexposed photo with visible detail in the shadows: 1.3 to 1.8.
- Washed-out picture or hazy scan: 0.6 to 0.8.
- Picture or render that looks too dark because linear data was shown without conversion: 2.2.
- The opposite, a picture that was corrected twice and looks pale: 0.45, which is close to 1 / 2.2.

The last two cases come from 3D software, scientific images and game textures. Screens expect values encoded with a curve near 2.2. A file saved as linear light lacks that encoding and shows far too dark.

## Two conventions, one trap

Programs disagree on what the number means. Here, and in the levels dialog of common photo editors, a number above 1 brightens. Many scripts write output = input ^ gamma instead, where a number above 1 darkens. If a value from a tutorial gives the opposite of what you expect, divide 1 by it: 2.2 becomes 0.4545.

## Limits

- Colors get weaker when you brighten strongly, because the smallest of the three channels rises most. The blue #3366CC turns into #7BA8E6 at gamma 2.2.
- Eight-bit files have few steps in the shadows. Large values pull these apart and can show stripes or noise.
- Areas that are fully black or fully white contain no detail that a curve could recover.
- This is a manual correction of one picture. It does not calibrate your monitor.`,
	features: [
		"Gamma from 0.1 to 5, where numbers above 1 brighten",
		"Black and white points stay exactly at 0 and 255",
		"The same curve for red, green and blue, so neutral greys stay neutral",
		"Keeps the original format, or saves PNG, JPEG, WebP or AVIF",
		"Transparency is not touched",
	],
	howToUse: {
		name: "How to correct the gamma of an image",
		steps: [
			{ name: "Load the image", text: "Drop it on the Image box, choose it or paste it." },
			{ name: "Enter the gamma", text: "Type a number in the Gamma field. Start with 1.4 to brighten or 0.7 to darken." },
			{ name: "Apply and compare", text: "Press Apply gamma and look at the shadows and at the lightest areas in the preview." },
			{ name: "Save", text: "Change the number and run again until it fits, then press Download." },
		],
	},
	faqs: [
		{ question: "What does a gamma of 2.2 mean?", answer: "It is the curve that screens and most image files are built around: the light output is about the input to the power of 2.2. Applying 2.2 here encodes a linear picture for such a screen." },
		{ question: "How do I undo a gamma correction?", answer: "Run the result again with 1 divided by the first value, so 0.5 undoes 2. Rounding to 256 steps means very dark tones will not return exactly." },
		{ question: "Should I use gamma or exposure for a dark photo?", answer: "Gamma opens the shadows and protects highlights. Exposure multiplies everything, which is closer to what a longer shutter time does but can clip bright areas." },
		{ question: "Can I set a different gamma for each color channel?", answer: "Not here. One value is used for all three, so this will not remove a color cast." },
		{ question: "Why did my photo get noisy?", answer: "Noise in dark areas was already there and became visible when those tones were lifted. Use a value closer to 1, or reduce the noise first." },
	],
	seoDescription: "Brighten or darken the mid-tones of a photo with a gamma from 0.1 to 5. Black and white stay fixed: at gamma 2.2 a mid-grey of 128 becomes 186.",
};
