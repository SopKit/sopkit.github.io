import type { ManualToolContent } from "../../tool-manual-content";

// Compared with Pillow on two APNG files that use partial frames, all disposal modes and a separate still picture.
export const content: ManualToolContent = {
	whatItIs: `Extract the frames of an animated PNG as separate PNG files. You get each frame as a complete picture at the full size of the animation, plus a JSON file with the time every frame is shown.

## Why the raw pieces are not enough

To save space, an APNG often stores only the rectangle that changes. In one of our test files the first frame was 100 × 60 pixels, but the second only 41 × 21, to be placed 10 pixels from the left and 10 from the top. The format also says what happens afterwards: leave the piece, clear it, or go back to the picture before it.

This page follows those rules and plays the animation in memory. Every frame is saved as you would see it on the screen. We compared the result with the Python library Pillow, using a file with all three rules and another with separate frames: every pixel was the same.

## What is in the JSON file

For each frame it holds the file name, the size and position of the stored piece, the delay as the fraction written in the file and in milliseconds, and the two rules for drawing and clearing. At the top are the total size and the number of plays, where 0 means without end.

You need these numbers to rebuild the animation elsewhere, for example as a sprite sheet with CSS steps, because a folder of pictures has no timing.

## The hidden still picture

An APNG may contain a picture that is not part of the animation. It is shown only by programs that cannot play it. The JSON marks such a file with separate-fallback, and the picture is not counted as a frame. If the first frame doubles as the still, it says animation-frame.

## When it says that the PNG is still

Many animated stickers lose their movement on the way. Websites and messengers convert them to a normal PNG or to WebP, and what you save is a single picture. The page then tells you that there is nothing to extract. Look for the original file, and try the download link rather than Save image as.

## Limits

- One file at a time, up to 120 frames
- Up to 8,192 pixels per side and 64 million pixels in all frames together
- Damaged files are refused with the reason, not half extracted
- Animated WebP and GIF are different formats and do not work here`,
	features: [
		"Saves every frame as a full-size PNG with transparency",
		"Follows the drawing and clearing rules of the format, so partial frames come out complete",
		"Writes a JSON file with the delay, position and size of each frame",
		"Tells a hidden still picture apart from the animation",
		"Numbers the files as frame-001, frame-002 and so on, with a ZIP for all",
		"Checks the sequence and checksums before it starts",
	],
	howToUse: {
		name: "How to extract frames from an animated PNG",
		steps: [
			{ name: "Open the animation", text: "Drop the .png or .apng file on Animated PNG." },
			{ name: "Press Extract frames", text: "Each frame appears with a preview, in playing order." },
			{ name: "Save what you need", text: "Download single frames, or take all of them and the JSON file as a ZIP." },
		],
	},
	faqs: [
		{ question: "How can I tell if a PNG is animated?", answer: "Open it here. A still picture gives a message at once, and an animation shows its frames." },
		{ question: "Do the frames lose quality?", answer: "No. They are saved as PNG, which keeps every pixel." },
		{ question: "How do I find the frame rate of an APNG?", answer: "Look at delayMs in the JSON file and divide 1000 by it. A delay of 40 ms is 25 frames a second, but each frame may have its own time." },
		{ question: "Can I get only the first frame?", answer: "Extract all and download frame-001. If the animation starts with an empty picture, choose a later one." },
		{ question: "Can I put the frames back together?", answer: "Yes. The APNG maker on this site takes the same files, and you can copy the delays from the JSON file." },
	],
	seoDescription: "Extract all frames of an animated PNG as full-size PNG files, with a JSON file that lists the delay of each frame. Up to 120 frames per file.",
};
