import type { ManualToolContent } from "../../tool-manual-content";

// Checked with a three-frame animation with transparency; all frames matched what the
// Pillow library shows for the same GIF.
export const content: ManualToolContent = {
	whatItIs: `Convert a GIF to PNG as a still picture, or save every frame of an animation as its own PNG. The first frame is the default. Switch on "Every frame" for the rest.

A PNG does not move. If you need the animation in another format, this is the wrong page: turn the GIF into a video or keep it as it is.

## One frame or all of them

With the switch off, a GIF gives one PNG. That is what you want for a logo, an old web graphic or a preview picture.

With the switch on, a small test animation of 200 × 120 pixels with three frames gave anim-frame-1.png, anim-frame-2.png and anim-frame-3.png, each about 1.5 KB. In longer animations the numbers get leading zeros, such as 007, so the files stay in order in any folder and in a video editor.

## Whole pictures, not leftovers

To save space, many GIFs store only the part that changed since the frame before. If you copy those parts out as they are, you get scraps with holes in them. This tool plays the animation internally and saves each frame the way you would see it on the screen, at the full size of the GIF.

The time each frame stays visible is not written anywhere. A PNG has no place for it, so note the speed if you plan to put the frames together again.

## Colors and edges

A GIF has at most 256 colors per frame, and a pixel is either fully clear or fully solid. PNG can do far more, but the conversion does not add what is missing:

- Dotted patterns in skies and shadows stay, because they are part of the picture.
- Jagged edges around a cut-out stay as well. On a dark page you may see a light fringe.

Enlarging a small GIF makes both more visible. If you can find the original drawing, use that.

## Size and limits

A single PNG is often about as large as the GIF frame it came from. All frames of a long animation together take far more, since each is a complete picture. Up to 500 frames are saved. Beyond that the tool stops and says how many the GIF has.`,
	features: [
		"Saves the first frame, or every frame with one switch",
		"Rebuilds partial frames into complete pictures",
		"Keeps transparent areas clear",
		"Numbers the files so they sort in the right order",
		"Packs the frames of one or more GIFs in a ZIP",
		"Can save the frames as JPG or WebP too",
	],
	howToUse: {
		name: "How to convert GIF to PNG",
		steps: [
			{ name: "Add a GIF", text: "Drop it on Choose GIF files. You see its first frame as a PNG." },
			{ name: "Turn on Every frame", text: "Only for animations. The list then fills with numbered pictures." },
			{ name: "Pick what you need", text: "Each frame has its own Download button." },
			{ name: "Or take them all", text: "The ZIP button above the list saves the complete set." },
		],
	},
	faqs: [
		{ question: "Can a PNG be animated?", answer: "There is a variant called APNG that can. The files made here are ordinary PNGs with one picture each." },
		{ question: "How do I get only one frame from the middle?", answer: "Turn on Every frame, look through the list and press Download next to the one you want." },
		{ question: "Does the picture get better as a PNG?", answer: "No. The 256 colors of the GIF stay as they are. PNG makes sure that nothing more is lost when you edit it." },
		{ question: "Why are there two almost identical frames?", answer: "Animations often repeat a picture to hold it longer. Each repeat counts as a frame." },
		{ question: "Can I make a GIF from the PNGs again?", answer: "Not on this page. You need a tool that puts pictures together and lets you set the time per frame." },
	],
	seoDescription: "Convert GIF to PNG: save the first frame as a still picture, or every frame as a numbered PNG in a ZIP. Transparency is kept. Up to 500 frames.",
};
