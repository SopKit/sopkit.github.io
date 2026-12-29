import type { ManualToolContent } from "../../tool-manual-content";

// Files parsed block by block and read back with Pillow and ffprobe. Delay unit: https://www.w3.org/Graphics/GIF/spec-gif89a.txt
export const content: ManualToolContent = {
	whatItIs: `Make an animated GIF from pictures. Add two or more images, put them in order, set the speed and the size, and download the GIF.

## A small example

Four PNG pictures of 100 × 60 pixels, width set to 200, a delay of 130 ms, a transparent background and Loop forever switched off gave a GIF of 200 × 120 pixels and 1.5 KB that plays once in about half a second. Two other programs read the same four frames and the same times from it.

## Speed

The frame delay is the time each picture stays on the screen. Divide 1000 by it to get pictures per second.

- 50 ms: 20 per second, the fastest setting here
- 100 to 150 ms: a flip-book, stop motion, a drawn loop
- 500 ms and more: before and after, steps of a guide
- 2000 ms: a slow slide show

GIF counts time in hundredths of a second, so 125 ms cannot be stored. The page rounds it to 130 and shows you the value it uses. All frames share one delay. To hold a picture for longer, press its Duplicate button.

## Pictures of different shapes

The first picture sets the shape. Fit inside shows the whole of each picture and leaves bars where it does not fill the frame. Fill and crop covers the frame and cuts off what sticks out. For photos from one camera both give the same result.

## Colors and clear backgrounds

A GIF holds at most 256 colors per frame, which shows in skies and skin as bands. Dithering breaks up the bands with fine dots, at the price of a larger file. Drawings and screenshots look cleaner without it.

With Transparent background on, empty areas stay clear. A GIF pixel cannot be half clear, so soft shadows and smooth edges turn hard. If that spoils your picture, choose the background color of the page where the GIF will stand, or make an animated PNG.

## Keeping the file small

Size grows with the width, the height and the number of frames. Half the width and height is a quarter of the pixels, and that usually saves more than cutting colors does. The longest side starts at 600 pixels at most and can be set up to 2048. GIF is a poor choice for long clips from a camera; a short MP4 is far smaller.`,
	features: [
		"Turns two or more JPG, PNG or WebP pictures into one animated GIF",
		"Move, duplicate and remove frames in a list with previews",
		"Delay from 50 to 2000 ms, rounded to what a GIF can store",
		"Transparent or colored background",
		"Fits pictures of different shapes whole, or crops them to fill the frame",
		"Fewer colors, dithering and an endless loop as options",
	],
	howToUse: {
		name: "How to make a GIF from images",
		steps: [
			{ name: "Add your pictures", text: "Drop them on Drop your image frames here. You need at least two." },
			{ name: "Sort them", text: "Use the arrows in the Frames list. The copy button repeats a frame." },
			{ name: "Set speed and size", text: "Enter the Frame delay and the Width. With Lock aspect ratio on, the height follows." },
			{ name: "Press Generate GIF", text: "The preview plays the finished file. Change a setting and press the button again if it is not right yet." },
			{ name: "Download GIF", text: "The line next to the button shows the file size, the number of frames and the dimensions." },
		],
	},
	faqs: [
		{ question: "How many pictures can I use?", answer: "There is no fixed limit. Each frame adds to the file size, and past a hundred or so the work takes noticeably longer." },
		{ question: "Can I make a GIF from a video?", answer: "Not on this page, which takes pictures only. The video to GIF converter on this site cuts a clip and turns it into a GIF." },
		{ question: "Why does my GIF have a white or black box around it?", answer: "Transparent background was off, so the clear parts were filled with the background color. Switch it on and generate again." },
		{ question: "How do I make a GIF that plays only once?", answer: "Switch off Loop forever. The animation then stops on the last picture." },
		{ question: "Can I add an animated GIF as a frame?", answer: "It counts as one still picture. To reuse its movement, split it with the GIF frame extractor and add the frames." },
		{ question: "Is there a watermark?", answer: "No. The file contains your pictures and nothing else." },
	],
	seoDescription: "Make an animated GIF from JPG, PNG or WebP pictures. Set speed, size, order and loop, with a clear or colored background. Up to 2048 px, no watermark.",
};
