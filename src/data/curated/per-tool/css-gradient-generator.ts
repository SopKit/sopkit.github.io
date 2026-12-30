import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Mix two or more colours into a linear, radial or conic gradient and copy the CSS. The preview changes while you move the sliders, and the same gradient is shown as a Tailwind class.

## Reading the code

background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); has three parts. 135deg is the direction. 0deg points up, 90deg to the right, 180deg down, so 135deg runs from the top left to the bottom right. Then follow the colours, each with the place where it is pure. Between two places the browser mixes them.

If two colours have the same place, you get a hard edge. That is how stripes and flags are made without a picture.

## Three kinds

- Linear runs in a straight line and suits headers and buttons
- Radial grows from the middle outwards, like a lamp on a wall
- Conic turns around the middle, like a pie chart

## Grey in the middle

Two strong colours from opposite sides of the colour wheel, such as yellow and blue, meet in a dull grey. The numbers are mixed, not the light. Add a third stop between them with a colour you like, or choose neighbours on the wheel. Newer browsers can also mix in another colour space: linear-gradient(in oklch, yellow, blue).

## Text on a gradient

A white heading may be easy to read on the dark end and vanish on the light one. Check the contrast at the lightest point under the text and not only in the middle. On printed pages and in some mail programs the gradient is missing. Put a plain background-color in front of it, so the text stays readable there.`,
	features: [
		"Linear, radial and conic gradients",
		"As many colour stops as you like, each with its own place",
		"Ready examples to start from",
		"CSS and a Tailwind class to copy",
		"Live preview",
	],
	howToUse: {
		name: "How to make a CSS gradient",
		steps: [
			{ name: "Start from an example", text: "Choose one under Gradient Presets or keep the start colours." },
			{ name: "Choose the kind", text: "Set Gradient Type and the Angle." },
			{ name: "Place the colours", text: "Change each colour and slider, and press Add color for a third one." },
			{ name: "Copy", text: "Copy the Raw CSS Code or the Tailwind class." },
		],
	},
	faqs: [
		{ question: "Can I animate a gradient?", answer: "Not its colours directly. Make the background larger than the box and move background-position, or register a colour as a custom property with @property." },
		{ question: "Is a gradient better than a picture?", answer: "It needs no download, stays sharp at every size and is one line of code." },
		{ question: "How do I make a gradient border?", answer: "Use border-image with the gradient, or put the box on a slightly larger one with the gradient as background." },
		{ question: "How do I put a gradient on text?", answer: "Set it as background, add background-clip: text and make the colour of the text transparent." },
	],
	seoDescription: "Make linear, radial and conic CSS gradients with any number of colours. Live preview, ready examples, CSS and a Tailwind class to copy.",
};
