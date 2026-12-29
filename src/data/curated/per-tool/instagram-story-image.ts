import type { ManualToolContent } from "../../tool-manual-content";

// Free areas: Meta Ads Guide, facebook.com/business/ads-guide/update/carousel/instagram-story,
// reel cover: help.instagram.com/1038071743007909. Read 30 December 2026.
export const content: ManualToolContent = {
	whatItIs: `Create a 1080 × 1920 picture for an Instagram story, with your text placed where the app's own controls do not cover it. The same page makes reel covers.

## What the app puts on top

At the top of a story sit the progress bar, your profile picture and your name. At the bottom are the reply field and, in ads, the button. Meta advises advertisers to leave about 14% at the top and 20% at the bottom free of text and logos. On this canvas that is 269 and 384 pixels, drawn as striped areas.

Between them remain 1267 pixels, two thirds of the height. Headline and second line are always fitted into that part. If you raise the text size too far, a message appears instead of text running under the controls.

Links, polls and other stickers are added in the app. Leave a calm spot for them, for example by choosing Top under Place text and keeping the lower middle empty.

## Landscape photos in an upright frame

A story is very narrow. A landscape photo of 1600 × 1200 keeps only 42% of its width when it fills the screen, and it is enlarged to 160%. Two better options:

- Show the whole photo with a blurred copy behind it. The picture then sits in the middle band.
- Take a portrait photo in the first place. A 3:4 phone photo keeps three quarters of its width.

## Reel covers

Choose Instagram reel cover under Size. Instagram's help page gives 420 × 654 pixels for a cover, which is a little shorter than the 9:16 of the video. The dashed area marks what both shapes show. The grid on your profile may trim covers again, so a title in the middle is safest.

## File

JPEG is the right choice for photos and gradients: 63 KB for the starting design, against 1.5 MB as PNG.`,
	features: [
		"1080 × 1920 canvas with the top 14% and bottom 20% marked",
		"Text can only leave the free area if you enlarge it, and then you are told",
		"Reel cover size with its own dashed guide",
		"Whole landscape photos on a blurred background",
		"Guides can be hidden and are not in the download",
	],
	howToUse: {
		name: "How to make an Instagram story image",
		steps: [
			{ name: "Choose story or cover", text: "Select Instagram story or Instagram reel cover under Size." },
			{ name: "Add your text", text: "Write a short Headline. Center is set at the start; change it with Align text." },
			{ name: "Place the photo", text: "Drop it, then drag it or switch to Show the whole photo." },
			{ name: "Check the stripes", text: "Nothing important should lie under a striped area." },
			{ name: "Download", text: "Save the file, send it to your phone and add it to your story." },
		],
	},
	faqs: [
		{ question: "Are the free areas the same on all phones?", answer: "No. On long screens the app shows bars around the story, on shorter ones the controls lie over it. The 14% and 20% cover the usual cases." },
		{ question: "Can I make a video story?", answer: "No, only a still picture. Instagram shows it for a few seconds like any other photo." },
		{ question: "Does the size also work for other vertical formats?", answer: "1080 × 1920 is the common 9:16 size, but other apps cover different parts of the screen, so the guides are only right for Instagram." },
		{ question: "Why is my picture zoomed in when I add it to a story?", answer: "The app fits pictures of other shapes to the screen. At exactly 1080 × 1920 there is nothing left to fit." },
		{ question: "How long should the text be?", answer: "Short enough to read in about three seconds, which is roughly ten words." },
	],
	seoDescription: "Make a 1080 × 1920 Instagram story or reel cover. Marks the top 14% and bottom 20% that the app covers and keeps your text between them.",
};
