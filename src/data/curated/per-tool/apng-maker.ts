import type { ManualToolContent } from "../../tool-manual-content";

// Output parsed chunk by chunk (acTL, fcTL, fdAT, CRC) and played back in Pillow; format: https://www.w3.org/TR/png-3/
export const content: ManualToolContent = {
	whatItIs: `Put several PNG pictures together into one animated PNG (APNG). You set how long each frame stays and how often the animation plays, and get a single file that moves in every current browser.

## APNG or GIF?

A GIF is limited to 256 colors per frame, and each of its pixels is either solid or clear. An APNG has full color and real transparency, so soft shadows and rounded edges look right on any background. In return the file is often larger, and older programs show a still: they see an ordinary PNG with the first frame. For stickers, icons and interface animations APNG is the better choice; for places that only accept GIF, use a GIF maker.

## Timing

Two fields control it. Default frame delay applies to every frame. If you fill in Per-frame delays, it takes over, and you need exactly one number per picture.

We made one from four pictures of 100 × 60 pixels with the delays 100, 200 300 1000 and three plays. The page answered: 4 frames · 1600 ms per play · 3 total plays. Read back by another program, the file had the same four pictures, pixel for pixel, with those times. The long last frame is a common trick: the viewer gets a moment to read the end before the loop starts again.

Some starting values:

- 40 ms: 25 pictures a second, smooth movement
- 100 ms: the pace of a classic web animation
- 500 to 2000 ms: a slide show

Total plays is the number of times the animation runs. With 0 it never stops. After the last play the final frame stays on screen.

## Rules for the pictures

- All frames must have the same width and height. If one does not, the message gives its name and both sizes.
- They must be still PNG files. Convert JPG or WebP pictures first.
- From 2 to 120 frames, at most 8,192 pixels per side, and 64 million pixels in total. That is, for example, 30 frames of 1920 × 1080.

Frames play in the order in which the files are listed, so number the names (01, 02, 03) before you select them together.

## Size

Each frame is stored as a complete picture. Programs that store only the parts that change can make smaller files. If yours is too large, lower the number of frames or the dimensions; both help more than anything else. If all pictures use the same kind of PNG, their data is taken over as it is. If they differ, for example one with a palette and one without, all are converted to full color with transparency, and the page tells you.`,
	features: [
		"Joins 2 to 120 PNG files into one animated PNG",
		"One delay for all frames or a separate time for each",
		"Plays a set number of times or without end",
		"Keeps full color and soft transparency in every frame",
		"Mixes palette, grayscale and color PNG files in one animation",
		"Names the file that does not fit when the sizes differ",
	],
	howToUse: {
		name: "How to make an animated PNG",
		steps: [
			{ name: "Add the frames", text: "Drop the pictures on Still PNG frames in animation order. Check the order in the list below the box." },
			{ name: "Set the timing", text: "Enter Default frame delay (ms), or one number per picture under Per-frame delays." },
			{ name: "Choose the plays", text: "Leave Total plays at 0 for an endless loop, or enter how many times it should run." },
			{ name: "Press Create APNG", text: "The preview moves right away. Download saves animation.png." },
		],
	},
	faqs: [
		{ question: "Is an APNG file named .png or .apng?", answer: "Both are in use. The name .png works in more places, because every program knows it, and the animation is the same." },
		{ question: "Why does my animated PNG not move?", answer: "The program shows only the first frame because it does not support APNG, or the website turned your upload into a still. Open the file in a browser to check." },
		{ question: "Can I use JPG pictures?", answer: "Not directly. Convert them to PNG first; the size of all pictures must match as well." },
		{ question: "How long can the animation be?", answer: "Up to 120 frames, each shown for as long as 65 seconds. For real video, a video format gives far smaller files." },
		{ question: "Can I turn an APNG back into pictures?", answer: "Yes, the APNG frame extractor on this site saves each frame as a PNG together with its timing." },
	],
	seoDescription: "Make an animated PNG from 2 to 120 PNG pictures. Set the time for each frame and the number of plays, and keep soft transparency that GIF loses.",
};
