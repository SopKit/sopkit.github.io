import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Fill a heading with a colour gradient and copy CSS that stays readable where the effect is not available. The tool also finds the palest point of your gradient and tells you its contrast.

## The trick behind it

CSS has no gradient for text colour. Instead the gradient is painted as the background, background-clip: text cuts that background to the shape of the letters, and color: transparent makes the real letters invisible so that you look through them.

This also explains how it fails. If the background is missing, nothing is left but transparent letters.

## Two safety nets in the code

- The first rule sets a normal colour, the Fallback colour. The gradient comes later, inside an @supports block, so a browser that does not know background-clip: text never makes the letters transparent
- A print rule puts the colour back on paper. Browsers leave backgrounds out when printing, to save ink. We printed a page with the usual snippet to PDF and the headline was gone completely. With the rule it is there

## Contrast along the line

A gradient is as readable as its weakest point, and that is often not at an end. The default runs from #7147c6 over #b7417b to #a4402d. On white, the lowest value is 4.91:1, at 58% of the way, so it passes 4.5:1 everywhere. Let the same purple end in the amber #f59e0b and the last letters have 2.14:1. For large headings, from 24px or from 18.66px in bold, WCAG accepts 3:1, and amber on white misses that as well.

Either darken the pale end or put the heading on a dark page. The preset Neon on dark shows how much more freedom you have there.

## Small things that look odd

- An ordinary block is as wide as the page, so a short heading would show only the first part of the gradient. display: inline-block makes the box as wide as the words
- text-shadow is drawn above the background. With transparent letters it covers the gradient instead of lying behind it. Use filter: drop-shadow() if you need a shadow
- Emoji lose their own colours and turn into flat shapes filled with the gradient. Put them in a span outside the class
- Letters like g and y can lose their tails when line-height is below about 1.1. A little padding at the bottom brings them back`,
	features: [
		"Two to twelve colours, each with its own position",
		"Lowest contrast along the gradient, and the place where it occurs",
		"A fallback colour with its own contrast figure",
		"Readable when printed",
		"Your own heading, size and page colour in the preview",
		"Presets with soft blends and with a hard split between two colours",
	],
	howToUse: {
		name: "How to make gradient text",
		steps: [
			{ name: "Write the heading", text: "Type your words in Text and set the Text size and Page colour." },
			{ name: "Set the colours", text: "Change the Colours along the gradient, press Add colour for more, and set the Angle." },
			{ name: "Check the contrast line", text: "If it warns you, darken the colour nearest to the place it names." },
			{ name: "Choose the fallback", text: "Set the Fallback colour to a dark tone from the gradient." },
			{ name: "Copy", text: "Copy the CSS and give your heading the class gradient-text." },
		],
	},
	faqs: [
		{ question: "Is the text still real text?", answer: "Yes. Search engines and screen readers find an ordinary heading, and visitors can select and copy it." },
		{ question: "Do I need -webkit-background-clip?", answer: "Yes, for Chrome and Edge before version 120, which know only the prefixed name. Firefox and Safari accept the plain one." },
		{ question: "Can I animate the gradient?", answer: "Make the background larger, for example background-size: 200% auto, and move background-position in a keyframe. Every frame is painted again, so keep it to one heading." },
		{ question: "What if the heading runs over two lines?", answer: "The gradient belongs to the whole box, so both lines share it from left to right. Set the angle to 180 degrees and it runs from the first line to the last." },
		{ question: "How do I make only one word colourful?", answer: "Put the class on a span around the word. The gradient then starts and ends with it." },
	],
	seoDescription: "Make gradient text with a fallback colour that also prints. Shows the lowest contrast along the gradient, so you see which letters would be hard to read.",
};
