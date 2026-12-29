import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A sepia filter replaces the colors of a photo with warm browns, like a print from the early days of photography. Add the photo, keep Strength (%) at 100 for the full effect or lower it for a hint of brown, and press Apply sepia.

## Where the brown comes from

Real sepia is chemistry. The toner turned the silver in a print into silver sulfide, which is brown and more stable than plain silver. The filter imitates only the color. It mixes the red, green and blue of each pixel into three new values, with the most going to red and the least to blue. The numbers are the ones browsers use for the CSS sepia() function, so a picture made here matches a web page that uses it.

## Worked example

Take the dark blue (10, 20, 30):

- New red: 10 × 0.393 + 20 × 0.769 + 30 × 0.189 = 24.98, saved as 25
- New green: 10 × 0.349 + 20 × 0.686 + 30 × 0.168 = 22.25, saved as 22
- New blue: 10 × 0.272 + 20 × 0.534 + 30 × 0.131 = 17.33, saved as 17

The blue has become a dark brown, (25, 22, 17). Medium gray, (128, 128, 128), becomes (173, 154, 120).

## Two things to expect

The picture gets brighter. The red weights add up to 1.35 and the green ones to 1.20, so very light areas run into the limit of 255 and lose detail. If a white dress or a cloud looks blank, use 60 to 80%, or darken the photo first.

White turns cream, not brown. Pure white ends at (255, 255, 239). For a visibly yellowed paper look you need a tint on top.

## How strong should it be

- 100%: no original color remains. Good for old-time portraits, invitations and history projects.
- 50%: half of the original color shows through. Medium gray becomes (150, 141, 124). The photo looks faded rather than old.
- 20 to 30%: a warm cast that ties a set of mixed photos together.

An old photo is more than brown. It has low contrast, dark corners and grain. Add those afterwards with a vignette and a film grain effect if you want a convincing copy. The filter does not repair scratches or restore a faded picture.`,
	features: [
		"Strength from 0% (untouched) to 100% (full sepia)",
		"Same matrix as the sepia() filter in CSS",
		"Works on color and on black-and-white photos",
		"Batch use: the same strength for every photo you add",
		"Output in the original format, or PNG, JPEG or WebP",
		"Picture size stays the same",
	],
	howToUse: {
		name: "How to give a photo a sepia tone",
		steps: [
			{ name: "Load the photo", text: "Drop it on the Images box. Add more if you want a matching set." },
			{ name: "Pick the strength", text: "Type a number in Strength (%). 100 is classic sepia, 50 is a faded look." },
			{ name: "Apply it", text: "Press Apply sepia and compare the light areas with the original." },
			{ name: "Download", text: "Save the file. If highlights look blank, lower the strength and run it again." },
		],
	},
	faqs: [
		{ question: "What color is sepia?", answer: "It is a reddish brown, named after the ink of the cuttlefish. In this filter medium gray becomes RGB 173, 154, 120." },
		{ question: "Can I make a black-and-white photo sepia?", answer: "Yes. Gray pixels turn brown in the same way, and at 100% the result depends only on the tones in the photo." },
		{ question: "Why did my photo become lighter?", answer: "The sepia numbers add up to more than one for red and green. Use a lower strength if light areas lose detail." },
		{ question: "Is there an undo for a sepia photo?", answer: "No. At 100% the original colors are gone from the file. Keep the original." },
		{ question: "How do I get the same look on a website?", answer: "Use filter: sepia(1) in CSS. This page saves the look into the file, which is better for prints, slides and apps without CSS." },
	],
	seoDescription: "Turn a photo sepia brown at any strength from 0 to 100%. Uses the same formula as CSS sepia(), works on many photos at once and keeps their size.",
};
