import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type a width or a height and the image resizer changes your pictures to that size in pixels, or to a percentage of what they were. It works on a single picture or a folder and keeps JPG as JPG and PNG as PNG.

## Three ways to use the two boxes

The lock decides what width and height mean:

- Locked: the numbers are a frame, and the picture fits inside it undistorted. Type one number and the other follows from your first picture.
- Unlocked with "Crop the edges": you get exactly that size, and what sticks out on two sides is cut off evenly.
- Unlocked with "Stretch the picture": you get exactly that size with nothing cut, but people look wider or thinner.

The difference matters as soon as a set mixes upright and wide pictures. We set 800 × 600 for four files. A wide photo of 4032 × 3024 pixels became 800 × 600. An upright iPhone photo of 2566 × 3313 became 465 × 600, since its height hit the frame first. With the lock off and 300 × 300 entered, all four came out at exactly 300 × 300.

If every picture should get the same width, whatever its height, use the batch image processor instead. There the height box can stay empty.

## Making a picture larger

Enlarging adds pixels but no detail. A thumbnail of 120 × 150 pixels in our set was blown up to 480 × 600 and looked soft, which the page says next to the file. Turn on "Do not enlarge small pictures" to leave such files at their own size. This is the sensible setting for a folder.

## File size after resizing

Half the width and half the height leave a quarter of the pixels. The upright photo above dropped from 814 KB to 343 KB at 50% and quality 90.

PNG graphics can behave the other way. A flat logo grew from 28.2 KB to 35.8 KB when it was halved, because scaling creates blended colors along every edge. Run such files through the lossless PNG optimizer afterwards.

## Pixels, centimeters and DPI

This page counts pixels only. For print, multiply: 10 cm at 300 DPI are 1181 pixels. The preset buttons hold common sizes for social networks, and pressing one unlocks the ratio and crops the edges.`,
	features: [
		"Exact pixels or a percentage",
		"Crop or stretch when the shape has to change",
		"One switch keeps small pictures from being blown up",
		"Presets for Instagram, Facebook, YouTube and other sites",
		"HEIC photos are read and saved as JPG",
		"All results in one ZIP, with the new size in each file name",
	],
	howToUse: {
		name: "How to resize an image",
		steps: [
			{ name: "Add images", text: "Click the box, drop files on it, or press Choose a folder." },
			{ name: "Enter the size", text: "Use Width and Height under Pixels, or switch to Percentage." },
			{ name: "Decide about the shape", text: "Keep Lock aspect ratio on, or turn it off and choose Crop the edges or Stretch the picture." },
			{ name: "Press Resize image", text: "With several files the button is called Resize all. Each row shows the old and new size." },
			{ name: "Download", text: "Use the arrow on a row, or the ZIP button for everything." },
		],
	},
	faqs: [
		{ question: "How do I resize without losing quality?", answer: "Make the picture smaller, not larger, start from the original, and keep Quality at 90 or above. PNG output adds no loss of its own." },
		{ question: "Why is my picture not exactly the size I typed?", answer: "The ratio is locked, so it fits inside your numbers instead of filling them. Turn the lock off to get the exact size." },
		{ question: "Can I resize to a size in KB?", answer: "Not on this page. The image compressor has a KB limit and lowers the pixels itself when that is needed." },
		{ question: "What is the largest file?", answer: "50 MB per picture. Bigger files are refused with a message." },
		{ question: "Does it keep transparency?", answer: "Yes for PNG and WebP. When you choose JPEG as output, clear areas become white." },
	],
	seoDescription: "Resize one picture or a folder to exact pixels or a percentage. Lock the shape, crop or stretch, and stop small pictures from being enlarged. 50 MB per file.",
};
