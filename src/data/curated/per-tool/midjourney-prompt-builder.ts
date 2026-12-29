import type { ManualToolContent } from "../../tool-manual-content";

// Written from buildMidjourney() in lib/ai/image-prompt.ts.
// Sources (archived copies, December 2026): docs.midjourney.com articles 32199405667853 (Version, with the table of
// parameters by version), 32859204029709 (Parameter List), 32173351982093 (No)
export const content: ManualToolContent = {
	whatItIs: `Describe a picture, choose a version and settings, and copy a Midjourney prompt whose parameters are valid for that version. V9, the default since 9 December 2026, is selected at the start. V8.2, V8.1, V7 and the anime models Niji 8 and Niji 7 are there as well.

## How a prompt is put together

The words come first and the parameters last. With the example on the page the result is:

- An old lighthouse keeper reading by a round window, oil painting, candlelight --ar 3:2 --v 9

Settings left at their default are not written, which keeps the prompt short. On the Midjourney website you paste it as it is. In Discord it needs /imagine prompt: in front, and a switch adds that.

## Parameters change with the version

Prompts found online often fail because they were written for an older model. The builder shows only what the chosen version accepts:

- --q, the quality setting, works in V7 with 1, 2 or 4. V8 and V9 do not have it.
- --hd gives 2048 pixel pictures in V8.1, V8.2 and V9. Their shape can be at most 4:1, against 14:1 without it.
- --thinking belongs to V9.
- --draft makes quick, rough pictures in V7 and V9.
- --tile x and --tile y, which repeat a pattern in one direction, arrived with V9.
- --raw takes the place of the old --style raw.

## What the sliders do

Stylize runs from 0 to 1000 with 100 as the default. Low values stay close to your words, high values let Midjourney decorate. Chaos, from 0 to 100, makes the four pictures differ more from one another. Weird goes up to 3000 and leads to odd, less predictable results. Move one at a time, or you will not know which made the difference.

## Words that help

Name the medium, the light and the viewpoint. "Linocut print, overcast daylight, low angle" says more than "beautiful, masterpiece, 8k". The six lists hold plain terms of that kind, and you can leave any of them at Not stated.

Do not write what should be missing. "A street with no cars" mentions cars, and cars may appear. Put cars under Leave out and it goes behind --no.

## Not using Midjourney?

Choose "Another image generator" as the version. You then get the description and modifiers alone, without parameters that other systems would read as noise.

This page writes prompts. It does not make pictures, and it has no connection with Midjourney.`,
	features: [
		"Only the parameters that the chosen version accepts",
		"V9, V8.2, V8.1, V7, Niji 8 and Niji 7",
		"Lists for medium, light, camera, mood, colour and setting",
		"Checks aspect ratios against the 14:1 and 4:1 limits",
		"Notes when a prompt holds \"no\" words, old weights or stray parameters",
		"Plain wording for other image generators",
	],
	howToUse: {
		name: "How to build a Midjourney prompt",
		steps: [
			{ name: "Describe the picture", text: "Say who or what is in it, what is happening and where, in one or two sentences." },
			{ name: "Add a look", text: "Choose from Medium, Light, Camera, Mood, Colour and Setting. Two or three are usually enough." },
			{ name: "Set version and shape", text: "Pick the version you use and an aspect ratio, then adjust the sliders if you want to." },
			{ name: "Copy", text: "Press Copy prompt and paste it in Midjourney's Imagine bar. Turn on For Discord if you work there." },
		],
	},
	faqs: [
		{ question: "Which Midjourney version is the newest?", answer: "V9, released as the default on 9 December 2026. V8.2 was the default from July until then." },
		{ question: "Where do parameters go in the prompt?", answer: "At the very end, after all the words, with a space before each pair of hyphens and no commas between them." },
		{ question: "What is the aspect ratio for a phone wallpaper?", answer: "9:16 is the nearest choice in the list. Current phones are a little taller, so expect to crop the sides. For a social feed use 4:5, and for a video thumbnail 16:9." },
		{ question: "Can I weight words with double colons?", answer: "Not in V7 or later. Midjourney's table lists multi-prompting as unsupported in all of them. Put the important thing first instead." },
		{ question: "Does --no work for everything?", answer: "It works best for objects, such as --no cars, people. Each word is also read on its own by the content filter, so avoid phrases that change meaning when split." },
	],
	seoDescription: "Build Midjourney prompts with the right parameters for V9, V8.2, V7 or Niji 8: aspect ratio, stylize, raw, tile and --no. Copy for the website or Discord.",
};
