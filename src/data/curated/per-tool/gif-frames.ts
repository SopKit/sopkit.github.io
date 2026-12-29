import type { ManualToolContent } from "../../tool-manual-content";

// Eight frames of two GIFs compared with Pillow; delays compared with the values written into the files.
export const content: ManualToolContent = {
	whatItIs: `Split an animated GIF into its frames and see how long each one is shown. Every frame is saved as a PNG, and a small JSON file keeps the timing and the loop count, which are lost when you only save pictures.

## What you get

A test GIF of 100 × 60 pixels gave the line "5 frames in the file, 100 × 60 px, loops forever" and then, under each picture, its time: 50, 100, 150, 200 and 1000 ms. The long last frame is typical. Makers of GIFs add a pause at the end so that the viewer can take in the result.

GIF stores these times in hundredths of a second, one for each frame. There is no frame rate in the file. If a program asks for one, use 1000 divided by the delay, and only if all delays are equal.

## The loop count

The JSON file says one of three things: loops forever, repeats a number of times, or plays once. If a GIF stops after a few rounds in your browser, this is where you see that the file itself asks for it.

## Rebuilding or editing an animation

The usual reason to split a GIF is to change something and put it together again. A way that works:

- Extract the frames here and keep the JSON file.
- Edit the PNG files. Keep the names, because the numbers hold the order.
- Join them in a GIF maker with the delay from the list.

Do not enlarge or sharpen the frames before that. A GIF has few colors, and each round of editing makes the dots and bands easier to see.

## Finding one moment

Often you want just one picture: a face, a line of text, the goal. Scroll through the previews and download only that one. The picture is as sharp as the GIF and no sharper, and many GIFs from video are only 480 pixels wide or less.

## Limits

One GIF at a time. Maximum frames is set to 60, so that a long clip does not fill the memory of a phone; you can raise it to 500. If the GIF has more frames than the limit, the page says so and tells you how many you got. Transparent areas stay clear. Animated WebP and PNG files are not GIFs and are refused.`,
	features: [
		"Saves each frame of a GIF as a full-size PNG",
		"Shows how many milliseconds each frame stays on screen",
		"Reports whether the GIF loops forever, a number of times, or once",
		"Exports names, delays and total length as JSON",
		"Rebuilds frames that store only the changed part",
		"Tells you when the frame limit has cut the list short",
	],
	howToUse: {
		name: "How to split a GIF into frames",
		steps: [
			{ name: "Add the GIF", text: "Drop it on Animated GIF." },
			{ name: "Set Maximum frames", text: "60 is enough for most. Enter up to 500 for a long one." },
			{ name: "Press Extract frames", text: "The previews appear in order, each with its number and time." },
			{ name: "Download", text: "Take single frames, or the ZIP with all of them and the timing file." },
		],
	},
	faqs: [
		{ question: "How do I get a still picture from a GIF?", answer: "Extract the frames, find the one you like and press its Download button." },
		{ question: "How can I see how many frames a GIF has?", answer: "The first line of the result gives the total, even if you export fewer." },
		{ question: "How do I find out the speed of a GIF?", answer: "Read the milliseconds under the frames. 100 ms for each means ten pictures a second." },
		{ question: "Why do some frames look almost the same?", answer: "GIFs made from video take many pictures a second, and little moves from one to the next. Those are real frames and not copies made by this page." },
		{ question: "Can I save the frames as JPG?", answer: "Not here. The GIF to PNG converter on this site also writes JPG and WebP, but it does not give you the timing." },
	],
	seoDescription: "Split an animated GIF into PNG frames and see the delay of each in milliseconds, plus the loop count. Exports the timing as JSON. Up to 500 frames.",
};
