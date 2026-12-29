import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Build a CSS text shadow from one or more layers: a soft lift, a hard offset, an outline, a neon glow or solid 3D letters. Every layer has its own distance, blur, colour and opacity.

## Reading a text-shadow line

text-shadow: 2px 3px 0 #e35b78, 6px 7px 9px rgba(35, 38, 91, 0.33);

Each layer is right, down, blur and colour. The first one in the list lies on top, directly below the letters. Here a sharp pink copy sits close to the text, and a soft dark one lies further away.

Two things you may know from box-shadow are missing: there is no spread and no inset. A thicker shadow needs more layers.

## How the effects are made

- Soft lift: one layer, straight down, small blur, low opacity
- Hard offset: one layer with blur 0, in a colour that differs strongly from the text
- Outline: four layers of 1px, one to each corner. For more than about 2px the corners get gaps
- Neon: two or three layers without offset and with growing blur, on a dark page. The letters themselves stay nearly white
- 3D letters: one layer for each pixel of depth, each one step further. A depth of 8px therefore writes 8 shadows

## Can it be read without the shadow?

The figure under the preview compares the letters alone with the page. The default has 16.82:1, so the shadow is only decoration. The Outline preset is the opposite: white letters on a pale page with 1.8:1. They are held together by a 1px line, which is enough for a big headline and not for small text.

Turn it round and a shadow can also help. Over a photo, a dark shadow with a blur of about the stroke width separates white words from bright spots. It is weaker than a dark layer over the picture, and it is no replacement for one if the text is important.

## When to leave it out

On body text a shadow makes the edges look dirty, above all on ordinary screens with visible pixels. Limit it to headings. Many layers with a wide blur are slow to paint, and animating them on a phone will stutter.`,
	features: [
		"One to twelve layers with separate offset, blur, colour and opacity",
		"3D letters with depth and direction, all layers written for you",
		"Your own text, size, text colour and page colour",
		"Contrast of the letters without the shadow",
		"Presets for soft lift, hard offset, neon, outline and 3D",
		"One short CSS rule to copy",
	],
	howToUse: {
		name: "How to make a text shadow",
		steps: [
			{ name: "Type your heading", text: "Fill in Text, then set Text colour, Text size and Page colour to match your site." },
			{ name: "Choose the kind", text: "Kind of shadow: your own layers, or 3D letters." },
			{ name: "Shape the layers", text: "Change Right, Down, Blur and Opacity of each layer. Add layer puts another one below the rest." },
			{ name: "Copy the rule", text: "Copy the CSS and use the class headline, or take only the text-shadow line." },
		],
	},
	faqs: [
		{ question: "How do I put an outline around text?", answer: "Take the preset Outline for 1px. For a thicker line use -webkit-text-stroke with paint-order: stroke fill, which keeps the letters at full weight in newer browsers." },
		{ question: "Can the shadow go up or to the left?", answer: "Yes, with negative numbers. -2px in Right moves the layer to the left." },
		{ question: "Does the shadow need extra room?", answer: "The layout does not reserve any. A long one can touch the line below, so raise line-height, and a parent with overflow: hidden will cut it off." },
		{ question: "Does it work on gradient text?", answer: "Badly. Those letters are transparent, so the shadow shows through them. Use filter: drop-shadow() there." },
		{ question: "Which browsers support it?", answer: "All of them, for many years and without a prefix." },
	],
	seoDescription: "Stack text shadows for soft, hard, neon, outline or 3D letters and copy the CSS. Checks whether the letters can be read without the shadow.",
};
