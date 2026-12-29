import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Set the corners with sliders, watch the box change, and copy the finished border-radius line. All four corners can share one value, each can have its own, or every corner can get two radii for egg and blob shapes.

## From one value to eight

- border-radius: 16px; rounds all corners equally.
- border-radius: 16px 16px 0 0; goes clockwise from the top left: top left, top right, bottom right, bottom left. This is a tab with a flat base.
- border-radius: 50% / 60% 60% 40% 40%; gives the horizontal radii before the slash and the vertical ones after it. On a box of 150 × 200 pixels, this draws an egg.

The page always writes the shortest form that means the same, so four equal numbers become one.

## What happens when radii are too large

A 9999px radius on a button cannot be drawn. If two radii on one side add up to more than that side, browsers shrink all radii of the box by one common factor until they fit. Try the Pill preset, a box of 240 × 80 pixels: 80 divided by 2 × 9999 is 0.4%, which turns 9999 into 40 pixels, exactly half the height. That is why a huge value makes a clean pill at any width, and the text under the preview tells you when this rule is at work.

The common factor has a side effect. Take 60px on the top left and bottom right and 20px on the other two, on a box 70 pixels high. One side needs 80 pixels, so everything shrinks to 87.5%, including corners that had enough room.

## Pixels, percent or rem

- Pixels give cards and buttons of different sizes the same corner.
- Percent counts from the width for the horizontal radius and from the height for the vertical one. A 50% radius is a circle on a square and an ellipse on a rectangle, so it does not make a pill.
- Rem grows with the reader's font size. The page converts with 16 pixels per rem.

Changing the unit converts your current values for the size of the preview box.

## Nested corners

A rounded card inside another rounded card looks right when the inner radius is the outer radius minus the gap. With an outer radius of 24px and 8px of padding, give the inner box 16px.

## Notes for real pages

- An image or video inside the box still has square corners. Add overflow: hidden to the box, or put the radius on the image.
- Tables with border-collapse: collapse ignore the property. Use separate borders.
- The prefixed lines are off by default. Unprefixed support started with Chrome 5, Firefox 4, Safari 5 and Internet Explorer 9, so they only help with browsers from about 2010.`,
	features: [
		"One radius for all corners, one per corner, or separate horizontal and vertical radii",
		"Pixels, percent and rem, with values converted when you change the unit",
		"Eight presets: card, pill, circle, top tab, leaf, chat bubble, egg and blob",
		"Preview box in the width and height you enter",
		"Tells you when radii overlap and which size browsers really draw",
		"Shortest valid CSS, optional old prefixes and a Tailwind class",
	],
	howToUse: {
		name: "How to create a border-radius",
		steps: [
			{ name: "Pick a mode", text: "Choose All corners, Each corner or Elliptical, or press a preset under Start from a shape." },
			{ name: "Set the unit and values", text: "Select px, % or rem, then move the sliders or type a number beside them." },
			{ name: "Match your element", text: "Enter its size in Box width (px) and Box height (px) and read the line below the preview." },
			{ name: "Copy", text: "Copy the CSS line, or the Tailwind class if you use Tailwind." },
		],
	},
	faqs: [
		{ question: "How do I make a circle with CSS?", answer: "Give the element equal width and height and set border-radius: 50%. If the sides differ, the result is an ellipse." },
		{ question: "Should a pill button use 50% or 9999px?", answer: "Use 9999px or any other very large length. A percentage would give the button long elliptical ends." },
		{ question: "Which corner comes first in border-radius?", answer: "Top left, then clockwise. With two values, the first is for top left and bottom right; with three, the second is for top right and bottom left." },
		{ question: "Can I set only the top corners?", answer: "Yes. Use Each corner and set the bottom ones to 0, or write border-top-left-radius and border-top-right-radius separately." },
		{ question: "What does the slash mean?", answer: "It separates horizontal radii from vertical radii. Without a slash, both are the same and the corner is part of a circle." },
	],
	seoDescription: "Shape corners with sliders and copy the border-radius line. Works with px, %, rem and elliptical radii, and shows when browsers shrink radii that overlap.",
};
