import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Cut a video to a square, to 9:16 for Reels and Shorts, or to another shape by removing what lies outside. Choose the shape, say which part to keep, and press Crop video. The rest is not squeezed or stretched.

## What is left after cropping

The largest box of the chosen shape is taken from the picture. From a 1920 × 1080 landscape video that leaves:

- 9:16: 608 × 1080, about a third of the picture
- 1:1: 1080 × 1080
- 4:5: 864 × 1080
- 4:3: 1440 × 1080
- 21:9: 1920 × 822

Look at the first line before you turn a landscape video into an upright one. Two thirds are gone, and the rest is narrower than the 1080 pixels Instagram and TikTok show. Two people who sit side by side will not both fit.

## Keeping the right part

Left to right and Top to bottom place the box. 50 is the middle. For a speaker one third from the left, 25 puts the face in the middle of a 9:16 box; for someone at the right edge, enter 100. Only one of the two numbers has an effect, depending on whether the sides or the top and bottom are cut.

The box does not move during the video. If the subject walks from one side to the other, split the clip and crop each part differently.

## Tested

A clip of 640 × 360 pixels cropped to 9:16 came out at 202 × 360, and to 1:1 at 360 × 360. Its 180 numbered frames were all there up to the last one, and the sound ran for the full six seconds. Sizes are rounded to even numbers, because video codecs need them.

## Crop, resize or bars?

Crop when the shape is wrong and you can do without the edges. Resize when the shape is right and the file is too large. If nothing may be lost, for instance slides with text, do not crop: upload the wide video, and the app adds bars above and below.

To cut away black bars that are already in a video, choose the shape of the picture inside. A cinema film in a 16:9 file usually becomes clean with 21:9.`,
	features: [
		"Seven shapes: 1:1, 9:16, 4:5, 16:9, 4:3, 3:4 and 21:9",
		"Position from edge to edge in percent",
		"Never stretches the picture",
		"Bit rate adapts to the smaller picture unless you set one",
		"Respects the rotation of phone videos",
		"Sound stays, or can be left out",
	],
	howToUse: {
		name: "How to crop a video",
		steps: [
			{ name: "Add the video", text: "One file at a time, in a format that your browser plays." },
			{ name: "Pick the shape", text: "For example 9:16 for a story or 1:1 for a square post." },
			{ name: "Place the box", text: "Change Left to right or Top to bottom if the subject is not in the middle." },
			{ name: "Crop", text: "Press Crop video. A clip of 30 seconds needs about 30 seconds." },
			{ name: "Check the edges", text: "Play the result. If a head is cut off, change the number and run it again." },
		],
	},
	faqs: [
		{ question: "How do I make a YouTube video fit TikTok?", answer: "Choose 9:16 and set the position of the main person. Expect to lose about two thirds of the width." },
		{ question: "Can I crop to an exact number of pixels?", answer: "Not here. The Video Editor on this site has boxes for the pixels to cut from each side." },
		{ question: "Why is the cropped file not one third of the size?", answer: "A smaller picture needs more data per pixel to look equally good, so the bit rate goes down less than the area does." },
		{ question: "Does cropping reduce the quality?", answer: "The remaining part is encoded again, with a loss that is hard to see. On a phone screen it is then enlarged, which makes it look softer." },
		{ question: "Can I crop part of the time as well?", answer: "That is trimming. Trim first, because a shorter clip is also cropped faster." },
	],
	seoDescription: "Crop a video to 9:16, 1:1, 4:5 or 16:9 and choose which part of the picture stays. Works in your browser and keeps the clip to its last frame.",
};
