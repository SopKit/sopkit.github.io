import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Make an organic blob shape with nothing but border-radius. Move four sliders or press Random shape, and copy a class that works on a coloured box, a photo or a video.

## How eight numbers make a blob

border-radius normally gets one number. It can take eight: four horizontal radii, a slash, and four vertical ones. Each corner is then a quarter of an ellipse instead of a quarter of a circle.

border-radius: 68% 32% 58% 42% / 38% 64% 36% 62%;

The order is top left, top right, bottom right, bottom left, on both sides of the slash. Look at the pairs: 68 and 32 make 100, and so do 58 and 42. Along every edge the two radii meet exactly, so no straight piece is left and the outline is round everywhere. That is why the tool has four sliders and not eight. Each one moves the point where the two curves of one edge touch.

If a pair adds up to more than 100%, the browser shrinks all the radii together, and you get another shape than the numbers say. A pair below 100% leaves a flat piece.

## What this method cannot do

A box with rounded corners has no dents. You can make an egg, a pebble or a drop, but not a splash, a cloud or a star. For those you need an SVG path or clip-path.

The shape is also only paint. Text inside still runs in a rectangle and can stick out at the corners, so give the box a generous padding. The clickable area does follow the curve.

## On a photo

Put the class on the img itself, take away the background, and add object-fit: cover so that a tall picture is cropped and not squeezed. No wrapper and no overflow: hidden is needed.

## Slow morphing

Tick Slow morphing and the code gets a keyframe that swaps the two numbers of every pair and goes back, in eight seconds. The keyframe only runs for visitors who have not asked for less motion. The browser paints the shape again in each frame, so one or two on a page are fine and a dozen will make a phone warm.`,
	features: [
		"Four sliders for all eight radii, always without a flat edge",
		"Random shapes, as many as you like",
		"Gradient of two colours, or remove it and use the class on a photo",
		"Morphing animation that respects the reduced motion setting",
		"Keeps its proportions and shrinks on narrow screens",
		"A few lines of CSS, with no image and no SVG",
	],
	howToUse: {
		name: "How to make a blob in CSS",
		steps: [
			{ name: "Get a shape", text: "Press Random shape until one is close, or start with Pebble, Egg, Drop or Lopsided." },
			{ name: "Refine it", text: "Move Top split, Right split, Bottom split and Left split. Values near 50% are calm, values near 20% or 80% are lively." },
			{ name: "Colour it", text: "Choose the First colour and Second colour, and the Width." },
			{ name: "Copy", text: "Copy the CSS and use class=\"blob\" on a div or an img." },
		],
	},
	faqs: [
		{ question: "Can the blob have a border or a shadow?", answer: "Yes. border and box-shadow both follow border-radius, which is an advantage over clip-path, where they are cut off." },
		{ question: "Why does my drop have a point?", answer: "A split of 0% or 100% on two neighbouring sides leaves a radius of zero, and that corner stays sharp. The preset Drop uses this on purpose." },
		{ question: "How do I make a blob that is wider than tall?", answer: "Change aspect-ratio: 1 in the code, for example to 3 / 2. The radii are percentages, so the shape stretches with the box." },
		{ question: "Can I export it as an SVG?", answer: "Not here. The result is CSS. For a logo or a printed page, draw the shape as a path in a vector program." },
		{ question: "Which browsers show it?", answer: "All current ones and very old ones too. Only aspect-ratio is newer, from Chrome 88, Firefox 89 and Safari 15." },
	],
	seoDescription: "Make organic blob shapes with one border-radius line of eight values. Random shapes, gradient and slow morphing. No dents possible: that needs SVG.",
};
