import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Drag the numbered points on the preview and the matching clip-path rule is written beside it. The generator covers the four basic shapes of CSS: polygon, circle, ellipse and inset. Copy the line into your style sheet and any image, section or button takes that shape.

## Reading a polygon

A polygon is a list of points, each with a distance from the left and from the top edge in percent. The hexagon that is loaded first reads:

clip-path: polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%);

Start with the first pair: 25% from the left, at the very top. Follow the pairs clockwise and you have drawn the outline. The last point joins the first by itself. Pull point 1 of a triangle from 50% 0% to 70% 10%, and only that one pair changes in the code.

Percentages follow the size of the element, so a shape made in a square box is stretched in a wide one. Set Preview box to 16:9 or 3:4 to see what that does to a star before you use it on a banner.

## Circle, ellipse and inset

- circle(45% at 50% 50%) has a radius and a center. The percentage belongs to neither the width nor the height. It is taken from the diagonal divided by 1.414. On a box of 400 × 200 pixels, 50% is therefore 158 pixels, which is more than half the height, and the circle is cut off at the top and bottom.
- ellipse() takes one radius from the width and one from the height, so it adapts to wide boxes.
- inset(10% round 20px) cuts a strip from each side and can round what remains.

## Adding movement

A clip-path can be animated with a transition as long as both states use the same function. For polygons, the number of points must be equal too. If a triangle should grow into a hexagon, give the triangle six points and place some of them on its sides with Add point.

## Surprises when you use it on a page

- A box-shadow or outline disappears, because it lies outside the clipped area. Put filter: drop-shadow() on a parent element for a shadow that follows the shape.
- The element keeps its rectangular space in the layout. Neighbors do not move in, and text around it does not follow the outline. For that you need float with shape-outside.
- Clicks outside the visible area go through to whatever lies behind.
- Keyboard focus rings are cut off as well. Keep a visible focus style inside the shape for links and buttons.
- Slanted corners can cut off text. Add enough padding on the side where the shape narrows.

According to caniuse, Chrome reads these shapes without a prefix from version 55, Firefox from 54 and Safari from 13.1. Curved outlines need path() or an SVG clip path, which this page does not draw.`,
	features: [
		"Draggable points for polygons, and a draggable center for circle and ellipse",
		"Twelve starting shapes, including triangle, hexagon, star, arrow, chevron and speech bubble",
		"Exact number fields for every point, radius and inset",
		"Keyboard control: arrow keys move a point by 1%, with Shift by 10%, and Delete removes it",
		"Square, 16:9 and 3:4 preview boxes",
		"CSS rule and Tailwind class, each with a copy button",
		"Warning when a shape would hide the whole element",
	],
	howToUse: {
		name: "How to make a CSS clip-path",
		steps: [
			{ name: "Choose the shape", text: "Select Polygon, Circle, Ellipse or Inset. For a polygon you can begin with one of the twelve shapes under Start from a shape." },
			{ name: "Adjust it", text: "Drag the points, or type percentages in the panel on the right. Add point puts a new corner on the longest side." },
			{ name: "Test the proportions", text: "Change Preview box to a shape close to your element." },
			{ name: "Copy the rule", text: "Press Copy beside CSS and paste the line into the rule for your element." },
		],
	},
	faqs: [
		{ question: "How do I make a triangle with clip-path?", answer: "Use clip-path: polygon(50% 0%, 100% 100%, 0% 100%); on an element with a background. Swap the values to make it point another way." },
		{ question: "How do I cut one side of a section diagonally?", answer: "Choose Slanted section and drag the lower corners. Only the two bottom points need different heights." },
		{ question: "Can I use pixels instead of percent?", answer: "CSS allows it, and you can even mix them with calc(), for example a corner cut of calc(100% - 20px). This page writes percentages, so edit the copied line for that." },
		{ question: "Do I still need -webkit-clip-path?", answer: "Only for old Safari versions. Current browsers read the plain property." },
		{ question: "Why is my clipped element invisible?", answer: "The points may lie on one line, or opposite insets may add up to 100%. The page shows a warning for both. Also check that the element has a height and a background." },
	],
	seoDescription: "Drag points to draw a CSS clip-path: polygon, circle, ellipse or inset. Twelve starting shapes, exact percent fields, and a CSS rule or Tailwind class.",
};
