import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Pick one colour and get the CSS for a neumorphic surface, also called soft UI: a shape that seems to be pushed out of the page or pressed into it. Two shadows make the effect, a dark one away from the light and a pale one towards it.

## The recipe

The page and the element have the same background colour. That is the point most copied snippets leave out, and without it you see an ordinary card with a strange glow. For this reason the code here has two classes, soft-page for the area around it and soft for the element.

With the colour #e2e8f4, a distance of 9px and a blur of 18px the shadows are:

- 9px 9px 18px #c0c5cf, the darker side
- -9px -9px 18px #ffffff, the lit side

Pressed puts the word inset before both. Convex and Concave add a weak gradient, which makes the surface look domed or hollow.

## Colours that work

The pale shadow must be lighter than the surface. White cannot get lighter, so on a white page one half of the effect is missing. Very dark colours have the same trouble with the dark shadow. Choose something between: pale grey-blue, sand, slate. The tool warns you when one of the shadows cannot be seen.

## The contrast problem

This is the reason soft UI stayed a style for concept pictures. In the example above the dark shadow has 1.4:1 against the surface. For the edge of a button or a text field WCAG asks for 3:1 (rule 1.4.11), and many people with weak sight will not find the control at all, nor will anybody with a phone in the sun.

Turning up the intensity makes the surface look dirty before it is clear on all sides. What works is a thin line. Tick Visible edge (3:1) and the tool looks for a shade of your colour that just passes; for #e2e8f4 it is #81848b with 3.04:1. The surface stays soft and the button can be found.

Pressed against raised is not enough to show that a switch is on, for the same reason. Add a word, a tick or a colour.

## Where to use it

One large card, a music player, a clock, a round knob: things where the shape is decoration. For forms and long lists of buttons take a style with real borders.`,
	features: [
		"Both shadows calculated from one surface colour",
		"Flat, convex, concave and pressed shapes",
		"Light from any of the four corners",
		"An optional 1px edge in a shade that reaches 3:1",
		"Black or white text, whichever is easier to read on your colour",
		"Warning when the colour is too pale or too dark for the effect",
	],
	howToUse: {
		name: "How to make a soft UI element",
		steps: [
			{ name: "Choose the colour", text: "Set the Surface colour to the background colour of your page." },
			{ name: "Choose the shape", text: "Flat, Convex, Concave or Pressed, and the corner the light comes from." },
			{ name: "Adjust the depth", text: "Move Distance, Blur and Intensity. Twice the distance is a good blur." },
			{ name: "Make controls visible", text: "Tick Visible edge (3:1) if the element is a button, a field or a switch." },
			{ name: "Copy", text: "Copy the CSS and use both classes, or give your page the same background yourself." },
		],
	},
	faqs: [
		{ question: "What is the difference between neumorphism and glassmorphism?", answer: "Neumorphism is solid: shadows on one colour. Glass is see-through and blurs whatever is behind it." },
		{ question: "Why does it not look right on my page?", answer: "The background around the element probably has another colour. Copy the same value into both." },
		{ question: "Does it work in dark mode?", answer: "Yes, with a dark grey and not with black. The preset Dark surface uses #2b3040, where white text has more than 13:1." },
		{ question: "Can I use it for buttons?", answer: "Only with something that shows the edge. Shadows alone do not meet the 3:1 that WCAG asks for around controls." },
		{ question: "Can I animate from raised to pressed?", answer: "CSS cannot blend an outer shadow into an inset one, so it jumps. Fade between two layers, or change to a smaller distance when pressed." },
	],
	seoDescription: "Get both soft UI shadows from one colour: flat, convex, concave or pressed. Shows the real contrast, often 1.4:1, and adds an edge that reaches 3:1.",
};
