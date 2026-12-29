import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Set the offset, blur, spread and colour of a box shadow with sliders, see it on a sample box and copy the box-shadow line or a Tailwind class.

## The five values

box-shadow: 4px 4px 16px 0px rgba(0,0,0,0.25) reads from left to right:

- 4px to the right. A negative number goes left
- 4px down. A negative number goes up
- 16px blur, the width of the soft edge
- 0px spread, which makes the shadow larger or smaller than the box
- the colour with its opacity

The word inset in front puts the shadow inside, as if the box were pressed in.

## Shadows that look real

Light mostly comes from above. So the vertical offset should be larger than the horizontal one, and often the horizontal one is zero. The higher a thing floats, the larger the offset and the blur, and the paler the shadow. A pure black at 25% is on the strong side. Try a dark tone of the background colour at 10 to 15%.

Designers often use two shadows at once, a small dark one near the edge and a large pale one. This page makes one at a time. Make both and join them with a comma: box-shadow: 0 1px 2px ..., 0 8px 24px ....

## Dark mode

On a dark page a dark shadow is nearly invisible. Show height there with a lighter surface or a thin border.

## Speed

A shadow costs little when it stands still. Animating it makes the browser paint the box again in every frame. Put the larger shadow on a pseudo-element and animate its opacity, and the movement stays smooth on cheap phones.`,
	features: [
		"Sliders for offset, blur, spread and opacity",
		"Shadow outside or inside the box",
		"Any colour, by picker or as a hex code",
		"Ready examples from soft to hard",
		"CSS line and Tailwind class to copy",
	],
	howToUse: {
		name: "How to make a box shadow",
		steps: [
			{ name: "Pick a start", text: "Choose one of the Shadow Presets." },
			{ name: "Set the direction", text: "Move Horizontal Offset and Vertical Offset." },
			{ name: "Make it softer", text: "Raise Blur Radius and lower Opacity until it stops drawing attention." },
			{ name: "Copy the line", text: "Take the Raw CSS Code or the Tailwind class." },
		],
	},
	faqs: [
		{ question: "What is the difference between blur and spread?", answer: "Blur makes the edge soft. Spread changes the size of the shadow before it is blurred." },
		{ question: "Why is my shadow cut off?", answer: "A parent has overflow: hidden. Give it some padding or remove that line." },
		{ question: "How do I put a shadow on a picture without background?", answer: "Use filter: drop-shadow(), which follows the shape. box-shadow always draws the rectangle." },
		{ question: "Does a shadow change the layout?", answer: "No. It takes no space and can lie over its neighbours." },
	],
	seoDescription: "Make a CSS box-shadow with sliders for offset, blur, spread and opacity, outside or inset. Copy the CSS line or a Tailwind class.",
};
