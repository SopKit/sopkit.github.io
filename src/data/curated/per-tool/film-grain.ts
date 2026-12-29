import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Film grain gives a clean digital photo the fine, uneven texture of analog film. Load a picture, set how strong and how coarse the grain should be, press Add grain, and download the result in the original format.

Grain does two useful jobs. It adds texture to skies, walls and AI images that look too smooth, and it hides banding, the visible steps in a soft gradient. It also ties together pictures from different cameras in one series.

## How strong is 30%

The grain is random noise with a bell-shaped spread: most pixels change a little, and a few change a lot. At 30%, a mid-grey area of value 128 varies by about 14 levels up or down (one standard deviation, out of 255). Measured on a 512 × 512 test area, the average stayed at 128, so the picture does not become brighter or darker there.

Dark and light areas get less. At the same setting, tones of 64 and 192 vary by about 12 levels, and pure black or white by only a few. Real film behaves in a similar way, and this keeps clean highlights from looking dirty.

## Amount and size by picture

- Portraits: 10 to 20% with a grain size of 1 px.
- Street and black-and-white photos: 30 to 50%, size 1 to 2 px.
- Rough, high-speed film look: 60% and more, size 2 to 3 px.
- Gradients with banding: 5 to 10%, size 1 px, which is hardly visible.

Size is counted in pixels of the picture, so a grain of 1 px disappears when a 24-megapixel photo is shown on a phone. Shrink the photo to its final size first and add the grain last.

## Monochrome or color

By default, all three color channels change together, so only the brightness flickers, like the silver grain of black-and-white film. Color grain (separate red, green and blue noise) gives each channel its own pattern. In small amounts it resembles color film; in large amounts it resembles a phone photo taken in the dark.

## Expect larger files

Noise is hard to compress. A 1600 × 1000 JPG of 87 KB became 651 KB with the default 30%. If the size matters, use less grain, lower the Quality (%) to about 80, or choose WebP. Very low quality settings smear the grain into blocks, so check the preview at full size.

## What it does not do

The tool adds texture only. Faded colors, light leaks, dust and vignettes are separate effects. Each run makes a new random pattern, so two runs with equal settings look alike without being identical, and grain cannot be taken out of the finished file. Keep your original.`,
	features: [
		"Grain amount from 0 to 100% with normally distributed noise",
		"Grain size from 1 to 20 px for fine or coarse film",
		"Weaker in shadows and highlights, strongest in the mid-tones",
		"Monochrome grain or separate noise for red, green and blue",
		"Same format as the original, or PNG, JPEG, WebP or AVIF with your quality",
		"Transparent areas stay transparent in PNG, WebP and AVIF",
	],
	howToUse: {
		name: "How to add film grain to a photo",
		steps: [
			{ name: "Choose the photo", text: "Drop it on the Image box. Resize it before this step if you need a smaller version." },
			{ name: "Set the grain", text: "Enter Grain amount (%) and Grain size (px). 30 and 1 are a visible but moderate start." },
			{ name: "Decide on color", text: "Turn on Color grain for a color film look, or leave it off for neutral grain." },
			{ name: "Add and download", text: "Press Add grain, check the picture at full size and press Download." },
		],
	},
	faqs: [
		{ question: "Should I add grain before or after resizing?", answer: "After. Making a picture smaller averages neighboring pixels, which removes most of the grain you added." },
		{ question: "Can grain hide banding in a sky?", answer: "Yes. Five to ten percent is usually enough to break up the steps, and few people will notice the noise itself." },
		{ question: "What is the difference between film grain and image noise?", answer: "Film grain comes from silver crystals or dye clouds in the film, and digital noise from the sensor. Digital noise is strongest in shadows, while this effect is strongest in mid-tones." },
		{ question: "Why does the photo look grey after adding a lot of grain?", answer: "Near black and white, noise can only go one way, so shadows are lifted slightly and highlights lose a little. Use a smaller amount for pictures with deep blacks." },
		{ question: "Does it work for black-and-white photos?", answer: "Yes. Leave color grain off, or colored specks will appear in the grey picture." },
	],
	seoDescription: "Add film grain to a photo and set its amount and size. Grain is strongest in mid-tones and lighter in shadows and highlights, much like real film.",
};
