import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Make a contact sheet of a video: one PNG with small pictures from the beginning to the end, each marked with its time. It shows at a glance what a long file contains.

## What it is good for

- Finding the right one among twenty files with names like MVI_0423
- A preview for a client or an archive, next to the file
- Checking a recorded lecture or a camera recording for the part where something happens
- Seeing whether an export broke off or turned black halfway through

## How the pictures are chosen

The video is divided into equal parts and one picture is taken from the middle of each. So the first is not the black frame at the very start, and the last is not the end card.

With 12 pictures from our clip of six seconds, the parts are half a second long and the times are 0.25, 0.75, 1.25 and so on up to 5.75 seconds. In a film of two hours, 12 pictures would be ten minutes apart. Take 40 or 80 for that.

From one minute on, the labels read 1:05 instead of seconds.

## Setting up the sheet

Pictures and Columns decide the layout. 12 in 4 columns gives three rows, 20 in 5 gives four. Cell size is the longer side of each picture in pixels; Gap is the space between them.

The preset cell of 160 pixels keeps the sheet small: 690 × 598 pixels for twelve pictures. That is right for an email. For print or for a big screen use 320 or more. The largest cell is 512.

White is a neutral background for documents. A dark grey makes film scenes look better, because the eye is not dazzled by the paper.

## If you need a cover picture

A cover for YouTube or a course page is a single large frame. Use the sheet to find the moment, note the time under the picture, and take that frame in full size with the video frame extractor.`,
	features: [
		"One PNG with up to 80 pictures",
		"Evenly spread, without the first and last frame",
		"Time under every picture, can be switched off",
		"Columns, cell size, gap and background colour",
		"Reads only the moments it needs, so long files are quick",
	],
	howToUse: {
		name: "How to make a contact sheet from a video",
		steps: [
			{ name: "Open the video", text: "Drop the file on the page." },
			{ name: "Choose the number", text: "Set Pictures and Columns. Multiples of the columns give a full last row." },
			{ name: "Set the look", text: "Change Cell size, Gap and Background, and leave Show times on if you want to find scenes again." },
			{ name: "Create it", text: "Press Make the sheet and download the PNG." },
		],
	},
	faqs: [
		{ question: "Can I choose the moments myself?", answer: "No, they are spread evenly. To pick them, save single frames and arrange them with an image contact sheet tool." },
		{ question: "Is this the same as a sprite sheet for a video player?", answer: "Nearly. Set Gap to 0 and switch off the times to get plain tiles. The VTT file that players also need is not made here." },
		{ question: "How long does a film take?", answer: "A few seconds up to a minute. The browser jumps to each moment and does not play the parts in between." },
		{ question: "Why are upright videos so narrow on the sheet?", answer: "The cell size limits the longer side, which is the height there. Raise it and use more columns." },
		{ question: "Can I get the pictures one by one?", answer: "Yes, with the Video Frame Extractor, in full resolution." },
	],
	seoDescription: "Make a contact sheet from a video: up to 80 small pictures with their times in one PNG. Choose the columns, size and background colour.",
};
