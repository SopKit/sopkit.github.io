import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A vignette darkens the corners of a photo so that the eye goes to the middle. Add your picture, set how dark the corners should be and how much of the center stays untouched, and press Add vignette.

## The two numbers

Strength in the corners (%) says how much of the edge color covers the very corner. Untouched center (%) says how far from the middle the fade begins, on the way to the corner.

We measured the defaults, 60 and 40, on a plain white picture of 1200 × 800 pixels:

- Center, and halfway to the left edge: 255, no change
- Middle of each side: 176, about 31% darker
- Corners: 102, exactly 60% darker

The fade is an oval that follows the shape of the picture, with a soft start and a soft end, so no ring is visible.

## Settings to start from

- Portrait: strength 30 to 40, center 40. You should notice it only when you switch between before and after.
- Dramatic light on a single object: strength 80, center 20.
- Old lens or toy camera: strength 70, center 50, with sepia or grain on top.
- Slide or banner with text at the edges: do not use one. Dark edges make text there harder to read.

## White and colored edges

Change Edge color to white and set the strength to 100, and the picture fades into white paper, a classic for wedding and baby photos. A color taken from the page background lets a photo melt into a website or slide. The fade reaches that color only in the corners, so the straight sides still show some picture. With the untouched center at 0, the middle of each side is about 79% covered.

## Limits

The oval always sits in the middle of the frame. If your subject is off-center, crop first so that it is where you want attention. The effect covers a sky and a white wall in the same way as everything else, and in a very light picture strong corners look dirty rather than dramatic. It cannot remove the dark corners a lens has caused. That is a correction, and raw converters do it with a profile of the lens.`,
	features: [
		"Corner strength from 0 to 100%",
		"Clear center from 0 to 95% of the way to the corner",
		"Any edge color, including white for a faded look",
		"Oval that adapts to wide, tall and square pictures",
		"Soft fade without a visible ring",
		"Same settings for several photos at once",
	],
	howToUse: {
		name: "How to add a vignette to a photo",
		steps: [
			{ name: "Load the photo", text: "Crop it first if the subject is not in the middle." },
			{ name: "Set the strength", text: "Type a value in Strength in the corners (%). 30 to 40 is subtle, 80 is strong." },
			{ name: "Set the center", text: "Raise Untouched center (%) if the face gets too dark." },
			{ name: "Pick a color and run", text: "Leave Edge color black or choose another, press Add vignette and download." },
		],
	},
	faqs: [
		{ question: "What is a vignette for?", answer: "It guides attention to the middle and closes the picture, much like a frame. Photographers darkened the edges of prints in the darkroom long before digital filters." },
		{ question: "How strong should it be for portraits?", answer: "About 30 to 40%. If viewers notice the dark corners before the face, it is too much." },
		{ question: "How do I make a white vignette?", answer: "Set Edge color to #ffffff and the strength to 100." },
		{ question: "Can I move the center of the vignette?", answer: "No. It is always in the middle of the picture, so crop to place the subject there." },
		{ question: "Can I remove a vignette from a photo?", answer: "Not with this tool. A white edge color at low strength hides it a little, but it also washes out the corners." },
	],
	seoDescription: "Add a vignette to a photo. Set how dark the corners get and how much of the center stays clear, or fade the edges to white or any color. Works in batches.",
};
