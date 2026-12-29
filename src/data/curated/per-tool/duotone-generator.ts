import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A duotone shows a photo in two colors: one for the shadows and one for the highlights, with every tone between them blended. Pick both colors, press Make duotone, and the picture is redrawn in your palette. It is a quick way to make unrelated photos look like one set on a website, a poster or a playlist cover.

## How a photo becomes two colors

First the tool works out how bright each pixel is. Then it places that brightness on a straight line between your two colors. Black lands exactly on the shadow color and white exactly on the highlight color.

With the default pair, dark violet #190f3a and pale yellow #ffe18c, middle gray lands about halfway, at (140, 120, 99). The hue in the photo no longer matters. A red coat and a green coat of equal brightness end up the same.

## Choosing a pair that works

The two colors need different brightness, not only different hue. Dark and light keeps the photo readable. Two medium colors, such as red and green, turn it into fog.

- For text on top of the photo, choose a dark shadow color and a highlight that is only moderately light.
- For a brand look, use the brand color as the shadow if it is dark, or as the highlight if it is bright, and pair it with near-black or off-white.
- For a print in one ink on white paper, set Highlights to #ffffff and Shadows to the ink color.
- Swap the two colors and you get a negative in your palette, which suits night scenes and album art.

A tint with one color is the same thing with black as the shadow.

## Contrast does most of the work

Photos taken in soft light have few real blacks or whites, so the result can sit in the muddy middle of your two colors. Raise Contrast (%) to 130 or 150 before you change the palette. More tones then reach the pure ends. Go too far and faces lose their modeling.

## Limits

This is a screen effect. In offset printing, duotone means two ink plates with their own curves, and a printer needs those as separate channels. The file made here is a normal RGB picture. A professional print shop can match two spot inks better from the black-and-white photo and your two color codes.`,
	features: [
		"Any two colors, by color picker or hex code",
		"Shadow and highlight ends hit your colors exactly",
		"Contrast control for flat photos",
		"One palette for a whole batch of photos",
		"Transparent parts of a PNG are kept",
		"Saves in the original format, or PNG, JPEG or WebP",
		"A mistyped hex code gives a clear message instead of a black picture",
	],
	howToUse: {
		name: "How to make a duotone image",
		steps: [
			{ name: "Add photos", text: "Drop one or several on the Images box. Clear subjects with light and shade work best." },
			{ name: "Set the colors", text: "Choose Shadows for the dark parts and Highlights for the light parts, or type hex codes." },
			{ name: "Raise the contrast if needed", text: "Start at 100. Try 130 when the picture looks foggy." },
			{ name: "Create it", text: "Press Make duotone, then Download. For several pictures there is a ZIP button." },
		],
	},
	faqs: [
		{ question: "What is a good duotone color combination?", answer: "One dark and one light color with some distance in hue, for example navy with peach, dark green with cream, or deep purple with yellow." },
		{ question: "Can I use three colors?", answer: "No. The tool blends between two. A tritone needs a third color for the middle tones." },
		{ question: "Why does my duotone look washed out?", answer: "Your colors are too close in brightness, or the photo has little contrast. Darken the shadow color first, then raise the contrast." },
		{ question: "How do I repeat the look on other photos?", answer: "Write down the two hex codes and the contrast value. The same three settings give the same mapping on every photo." },
		{ question: "Does it work on logos and drawings?", answer: "Yes, but a flat drawing has few tones. Black lines on white simply become shadow color on highlight color." },
	],
	seoDescription: "Make a duotone image from any photo: choose a shadow and a highlight color by picker or hex code, adjust the contrast and save the same look for a whole set.",
};
