import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Make a frosted glass panel in CSS: set the blur, the tint and the border, look at it over four different backgrounds, and copy the CSS or the Tailwind classes. The tool also tells you whether the text on the glass can be read.

## What makes it look like glass

One property does the work: backdrop-filter: blur(16px). It blurs what lies behind the box, and you only see that if the box itself is partly transparent. With a solid background the blur is still calculated and nobody sees it. A thin pale border and a soft shadow finish the edge.

Over a plain white page there is nothing to blur, and glass looks like a grey rectangle. Pick Plain white page under Behind the glass before you decide on this style for a whole site.

## The text is the hard part

You do not control what scrolls behind the panel, so the tool measures the two worst cases, black and white. White text on a white tint of 25% has 10.36:1 over black and 1:1 over white: over a bright photo it is gone. Body text needs 4.5:1.

Blur does not help here, because a blurred white area is still white. The tint does. With white text on the dark blue #0f172a, 60% opacity gives 4.68:1 even over pure white, and 59% is the lowest that passes. With a pure black tint 54% is enough. The presets Readable dark and Readable light start from values that pass.

## What it costs

The browser must blur the area behind the panel again each time that area changes, for example on every frame while you scroll. One fixed header is fine. Twenty glass cards in a moving list are not, above all on cheap phones. A smaller blur radius and fewer panels help more than any other trick.

## Two surprises

- A glass panel inside a glass panel does not blur the page. In our Chrome test the inner one saw only what is inside the outer panel, and the page stayed sharp
- An element with position: fixed inside the glass is placed from the glass, not from the window. A menu or dialog that opens from a glass header is better placed outside it in the HTML

## The extra lines in the code

-webkit-backdrop-filter is needed for Safari before version 18. The @supports block gives browsers without the property a nearly solid panel. The last block does the same for people who asked their system for less transparency; Chrome follows that setting, Safari does not yet. Turn off Add solid fallbacks if you want only the short version.`,
	features: [
		"Blur, tint, saturation, border, corners and shadow with sliders and number fields",
		"Four backgrounds behind the glass, plain white and plain dark among them",
		"Contrast of the text over the darkest and the lightest page",
		"The lowest tint opacity at which the text passes",
		"CSS with a solid fallback, or without it",
		"Tailwind classes that give the same result",
	],
	howToUse: {
		name: "How to make a glass panel",
		steps: [
			{ name: "Start from a preset", text: "Light glass, Dark glass, or one of the two Readable ones if the panel holds text." },
			{ name: "Set the glass", text: "Move Blur and Tint opacity. Choose a Tint colour and a Text colour." },
			{ name: "Try bad backgrounds", text: "Under Behind the glass choose Black and white stripes, then Plain white page." },
			{ name: "Read the contrast line", text: "If it warns you, raise Tint opacity to the value it names." },
			{ name: "Copy the code", text: "Copy the CSS and put class=\"glass\" on your element, or copy the Tailwind classes." },
		],
	},
	faqs: [
		{ question: "Why is my backdrop-filter not working?", answer: "Most often the background is solid, or nothing lies behind the box. Also check that no parent has its own filter, opacity below 1 or backdrop-filter, because then only the inside of that parent is blurred." },
		{ question: "Do I still need the -webkit- prefix?", answer: "Yes, for iPhones and Macs with Safari 17 or older. Safari 18, Chrome 76, Edge 79 and Firefox 103 accept the plain name." },
		{ question: "What is the difference between filter and backdrop-filter?", answer: "filter: blur() blurs the element with its text. backdrop-filter blurs only what is behind it." },
		{ question: "Is glassmorphism accessible?", answer: "It can be, if the tint alone gives the text enough contrast and controls have an edge you can see. A pale tint with white text is not." },
		{ question: "How much blur should I use?", answer: "Between 8 and 20px shapes behind the panel lose their edges and the colours still show. Far beyond that the panel turns into one flat colour and costs more to draw." },
	],
	seoDescription: "Set blur, tint and border of a frosted glass panel and copy CSS or Tailwind. Shows the text contrast over black and white pages and the lowest safe tint.",
};
