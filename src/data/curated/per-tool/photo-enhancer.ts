import type { ManualToolContent } from "../../tool-manual-content";

// The numbers were read from files saved by the tool: a two-tone test edge, and a flat gray version of a photo.
export const content: ManualToolContent = {
	whatItIs: `Improve a dull, dark or slightly soft photo with six sliders or one press of Auto fix. The changes show at once, Show original lets you compare, and the photo is saved at its full resolution.

This is a set of darkroom controls and not an AI that paints new detail. It can bring out what the camera recorded. It cannot turn a tiny picture into a large one, and it cannot rescue a face that is blurred beyond recognition.

## What Auto fix does

It measures how dark the darkest and how bright the brightest parts are, leaving out the extreme half percent, and stretches the photo toward the full range from black to white. A photo that already uses the range keeps its light and gets only a touch of sharpening. In a deliberately flat test photo, all tones sat between 96 and 166 on the scale of 0 to 255. Auto fix set Contrast to 150% and Sharpness to 25, and the tones then reached from 80 to 185.

It stops there on purpose. Fog, snow and dusk are supposed to look soft. Push the sliders further yourself if the photo can take it.

## Sharpness, and what it really changes

Sharpening makes the light side of an edge lighter and the dark side darker, so the eye sees it as crisp. On a test picture where a gray of 100 meets a gray of 200, Sharpness at 50 changed the row of pixels across the edge to 100, 99, 78, 222, 201, 200. The flat areas on both sides kept their values.

Too much of it gives bright halos around branches and rooftops, and makes noise in dark areas visible. Values from 20 to 50 suit most photos. Judge it on a detail such as eyes or lettering, not on the sky.

## An order that works

- Brightness first, until faces look right.
- Contrast next, a little at a time.
- Warmth for photos with a blue or orange cast from lamps.
- Color strength last, since contrast already makes colors stronger.
- Sharpness once everything else is settled.

Parts that are pure white or pure black hold no information, and no slider brings it back. If you can choose, start from the slightly darker of two shots.`,
	features: [
		"Auto fix reads the light in your photo and sets the sliders for you to adjust",
		"Brightness, Contrast, Color strength and Warmth",
		"Sharpness that works on edges and leaves flat areas alone",
		"Blur of up to 20 pixels for soft backgrounds",
		"Show original switches between before and after",
		"Saves every pixel of the original, also when the preview is smaller",
	],
	howToUse: {
		name: "How to improve a photo",
		steps: [
			{ name: "Open the photo", text: "Drop a JPG, PNG, WebP or HEIC file with up to 64 million pixels." },
			{ name: "Try Auto fix", text: "It moves the sliders to values taken from the photo. Reset undoes all of it." },
			{ name: "Fine-tune", text: "Adjust the sliders, and press Show original now and then to make sure it still looks natural." },
			{ name: "Download", text: "Press Download photo. The file type stays the same unless you change Save as." },
		],
	},
	faqs: [
		{ question: "Can it fix a blurry photo?", answer: "It helps with slight softness. Motion blur and wrong focus cannot be undone by sharpening." },
		{ question: "Does it make the picture larger?", answer: "No, width and height stay the same. Image Resizer changes the size, and an enlarged picture gains no detail there either." },
		{ question: "Why does my photo look grainy after sharpening?", answer: "Pictures taken in low light contain noise, and sharpening lifts it along with the edges. Lower Sharpness to 20 or less." },
		{ question: "Is this an AI enhancer?", answer: "No. It does the same calculation on every photo, never adds anything that was not there, and runs on your own device." },
		{ question: "Can I use the same settings for several photos?", answer: "The page handles one photo at a time. The sliders show their values, so you can enter them again for the next one." },
		{ question: "How do I correct a yellow photo?", answer: "Move Warmth to the left, to about -20 to -40, until white things look white." },
	],
	seoDescription: "Fix a dull or soft photo with Auto fix or six sliders, from brightness to real edge sharpening. Compare with the original and save at full size.",
};
