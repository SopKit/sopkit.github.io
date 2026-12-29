import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This tool turns a color photo into black and white. Add one photo or many, press Make black and white, and download the gray version in the format the photo already had. You decide which colors come out light and which come out dark, because that choice makes or breaks a black-and-white picture.

## Why red turns dark and green turns light

A color has no single "correct" gray. By default the tool uses 21.26% of the red value, 71.52% of the green and 7.22% of the blue, because eyes see green as much brighter than blue. These are the weights the web standard for grayscale filters uses.

- Pure red (255, 0, 0) becomes gray 54.
- Pure green (0, 255, 0) becomes gray 182.
- Pure blue (0, 0, 255) becomes gray 18, almost black.
- A brown such as (200, 100, 50) becomes gray 118.

White, black and existing grays do not change.

## Changing the mood with "Gray from"

Black-and-white photographers put colored glass in front of the lens to lighten some tones and darken others. The channel choices do the same job afterwards. In our test portrait of an astronaut in an orange suit, a point on the sleeve came out as gray 119 with Natural brightness, 213 with Red channel only and 67 with Blue channel only. Same photo, three different suits.

- Red channel only: light skin, dark blue sky, pale lips. Often flattering for portraits.
- Green channel only: close to the natural mix, with a bit more texture in skin.
- Blue channel only: dark skin and freckles, bright sky, more noise. A rough, old look.
- Equal mix: every color counts one third. Pure red, green and blue all become 85, so a colorful chart can lose its differences.

## When the result looks flat

Color can separate things that have the same brightness, and that separation is gone in gray. Try another channel first. Then raise Contrast (%) to 120 or 130, which pushes dark tones down and light tones up around the middle.

## What the file is

The picture looks gray, but the file still stores red, green and blue, with the same number in all three. Screens, websites and home printers accept that. A print shop or journal that asks for a file in "grayscale mode" with one channel needs a conversion in its own software. For a picture with only pure black and pure white, without grays, use a threshold tool instead.`,
	features: [
		"Five ways to mix the gray: natural brightness, equal parts, or red, green or blue alone",
		"Contrast from 0 to 300% in the same step",
		"Several photos in one run, saved separately or as a ZIP",
		"Keeps JPG as JPG, PNG as PNG and WebP as WebP, or converts to the format you pick",
		"Full original width and height",
		"Transparent areas of a PNG or WebP stay transparent",
	],
	howToUse: {
		name: "How to make a photo black and white",
		steps: [
			{ name: "Add your photos", text: "Drop them on the Images box or paste one from the clipboard." },
			{ name: "Choose the gray", text: "Leave Gray from on Natural brightness, or pick a channel to lighten or darken certain colors." },
			{ name: "Set the contrast", text: "Keep 100 for the first try. Raise it if the picture looks dull." },
			{ name: "Convert and save", text: "Press Make black and white, look at the preview and press Download." },
		],
	},
	faqs: [
		{ question: "Is grayscale the same as black and white?", answer: "In photography, yes: both mean a picture in shades of gray. In printing and engraving, black and white can also mean two tones only, which needs a threshold." },
		{ question: "Can I get the colors back later?", answer: "No. The gray file holds only brightness, so keep the original photo." },
		{ question: "Why is my blue sky so dark?", answer: "Blue counts for only 7% of the brightness. Choose Blue channel only or Equal mix to make it lighter." },
		{ question: "Does a gray photo take less space?", answer: "A little as JPG, because no color has to be stored. A 4000 × 2667 photo of 982 KB became 864 KB at quality 90." },
		{ question: "Can I leave one color in the picture?", answer: "Not here. This tool changes every pixel in the same way and has no brush or selection." },
		{ question: "Will it print without color ink?", answer: "That depends on the printer driver. Many printers mix colored ink into gray, so choose black ink only in the print dialog." },
	],
	seoDescription: "Convert a photo to black and white and choose which colors turn light or dark. Set the contrast, do many photos at once and keep JPG, PNG or WebP.",
};
