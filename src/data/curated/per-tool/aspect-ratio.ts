import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `An aspect ratio is the width divided by the height, written as the smallest pair of whole numbers. 1920 × 1080 reduces to 16:9. Enter a width and a height to get the ratio, then type one side of a new size and the other side follows.

## Finding the missing side

New height = old height × new width ÷ old width. For a 4000 × 3000 photo that has to be 1080 wide, that is 3000 × 1080 ÷ 4000 = 810.

Many sizes do not come out whole. Scale 1366 × 768 to a height of 720 and the exact width is 1,280.625. The page gives you 1281 as the nearest whole pixel and suggests 1280 for video, because common video formats need even numbers on both sides.

## Ratios that are not what the label says

Screens are named by the nearest familiar ratio, and it is not always exact.

- 1366 × 768 is sold as 16:9. It is really 683:384, about 0.05% off.
- 2560 × 1080 is sold as 21:9 and is 64:27.
- 3440 × 1440 is also sold as 21:9 and is 43:18, a little wider.
- 1920 × 1200 is 16:10, which reduces to 8:5.

Everyday ratio shows the familiar name and how far off the numbers are. It matters when a video leaves a thin black line on one screen and not on another.

## Fitting a picture into a different shape

This page resizes and does not crop. If you need a 4:5 post from a 16:9 photo, no resize will do it without stretching faces. Something has to go: crop the sides, or add bars at the top and bottom.

To see how much you would lose, press 4:5, type the photo's height under New height and compare the new width with the one you have. From a 1920 × 1080 frame, a 4:5 crop at full height keeps 864 of the 1,920 pixels.

## It is not only for pixels

Any unit works, as long as both sides use the same one. A 24 × 36 cm frame and a 100 × 150 cm poster are both 2:3, so one file suits both.`,
	features: [
		"Reduces any width and height to its smallest whole-number ratio",
		"Fills in the missing side from either direction",
		"Shows the exact decimal and the nearest whole pixel",
		"Suggests an even size for video when it differs",
		"Names the closest everyday ratio and the error in percent",
		"Buttons for common ratios, with a list of where each one is used",
	],
	howToUse: {
		name: "How to resize without distortion",
		steps: [
			{ name: "Enter the original", text: "Type Width and Height, or tap a common ratio such as 16:9." },
			{ name: "Type the side you know", text: "Under Same shape, new size, fill in New width or New height." },
			{ name: "Copy the size", text: "Copy size gives both numbers, already rounded to whole pixels." },
		],
	},
	faqs: [
		{ question: "How do I calculate an aspect ratio?", answer: "Find the largest number that divides both sides and divide by it. For 1920 and 1080 that is 120, which leaves 16:9." },
		{ question: "What ratio is 1080 × 1350?", answer: "4:5, the tall portrait format for an Instagram feed post." },
		{ question: "Is 4K 16:9?", answer: "The 4K of televisions and monitors, 3840 × 2160, is 16:9. Cinema 4K is 4096 × 2160, which is wider at 256:135." },
		{ question: "Is 8:5 the same as 16:10?", answer: "Yes. 8:5 is the reduced form. Screen makers write 16:10 so that it is easy to compare with 16:9." },
		{ question: "What happens if I ignore the ratio?", answer: "The picture is stretched or squeezed. Circles turning into ovals are the first thing you will notice." },
	],
	seoDescription: "Find the aspect ratio of any width and height, then get the missing side for a new size. Shows exact and whole pixels, and even numbers for video.",
};
