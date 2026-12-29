import type { ManualToolContent } from "../../tool-manual-content";

// Written from the placeholder-image engine in visual.js and src/lib/image/placeholder.ts.
// Ad sizes: support.google.com/google-ads/answer/7031480
export const content: ManualToolContent = {
	whatItIs: `Create a plain stand-in picture of an exact size, with its dimensions or your own words in the middle. Type a width and height up to 4,096 pixels, choose two colours, and download it as PNG, JPG, WebP or SVG. The preview follows your typing.

Leave the label empty and the size is printed on the picture, so a layout full of them tells you at a glance which slot is 640 × 360 and which is 300 × 250.

## Which format to take

SVG is the best choice for web work. A 728 by 90 banner is a few hundred bytes, it stays sharp at any zoom, and it needs no file at all: choosing SVG also shows a data URI that you can paste straight into an img src or a CSS url(). A placeholder built that way works offline and does not depend on someone else's image service staying online.

Choose PNG when a design program, a CMS or a test needs a normal picture. JPG and WebP help when the code you are testing accepts only those types.

## Sizes worth remembering

- 1200 × 630 for link previews on social sites
- 1920 × 1080 for a full-screen slide or video still
- 300 × 250, 728 × 90 and 160 × 600 for common display adverts
- 1080 × 1080 for a square social post

## Why use one at all

A page with missing pictures jumps when they finally load. If the placeholder has the same width and height as the real picture, spacing, cropping and line lengths can be judged now, and nothing moves later when you swap the files.

Try awkward shapes as well. A 160 by 600 tower shows whether a card grid copes with a tall picture, and a 1 by 1 image shows what your component does with nonsense.

Text is sized to the picture. In a flat banner it is about a third of the height, and a long label shrinks until it fits inside the width. In a very small picture it becomes unreadable, which is expected: a 32 pixel icon has no room for words.

## Before you publish

Placeholders have a habit of reaching the live site. The file name contains the size, for example placeholder-728x90.svg, so searching your project for "placeholder-" finds every one that is left. For the data URI version, put a word you can search for in the label.`,
	features: [
		"Any size from 1 × 1 to 4,096 × 4,096 pixels",
		"Prints the dimensions, or a label of your own",
		"PNG, JPG, WebP and SVG",
		"SVG also as a data URI, so no file is needed",
		"Text that adapts to banners and tall towers",
		"File names that contain the size",
	],
	howToUse: { name: "Make a placeholder image", steps: [
		{ name: "Set the size", text: "Fill in Width (px) and Height (px)." },
		{ name: "Label and colours", text: "Leave Label blank to print the size, or type your own text. Choose Background and Text color." },
		{ name: "Pick a format", text: "SVG for web pages, PNG for everything else." },
		{ name: "Take it", text: "Press Download, or with SVG copy the data URI." },
	] },
	faqs: [
		{ question: "Can I link to a placeholder by URL?", answer: "Not here, since nothing is stored on a server. Use the SVG data URI instead: it goes where a link would go and never breaks." },
		{ question: "How do I make a transparent placeholder?", answer: "This tool always paints a background. For an invisible spacer, set the size in CSS." },
		{ question: "What does the SVG font look like?", answer: "It uses the viewer's own sans-serif font, so letters differ slightly between computers. PNG, JPG and WebP look the same everywhere." },
		{ question: "Can I make several sizes at once?", answer: "No, one at a time. Change the numbers and download again." },
		{ question: "Will placeholder images hurt my page?", answer: "In a draft, no. On a public page they look unfinished, so search for the file name before release." },
	],
	seoDescription: "Make dummy images of any size up to 4,096 px, with the dimensions or your own text on them. PNG, JPG, WebP, or SVG with a data URI to paste.",
};
