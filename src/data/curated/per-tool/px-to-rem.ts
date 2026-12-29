import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Divide the pixel value by the root font size to get rem. With the browser default of 16 px, 24px is 1.5rem. Convert one value in the boxes at the top, or paste a whole stylesheet below and get it back with every px length rewritten.

## rem and em are measured from different things

rem looks at the font size of the html element. em looks at the font size of the parent when you use it for font-size, and at the element's own font size for padding, margin and the rest. That is why there are two boxes, Root font size and Parent font size, and only em reacts to the second one.

With a 16 px root and a 20 px parent, 24px is 1.5rem but 1.2em.

## The 10 px root

Some stylesheets set the root to 62.5%, which makes 1rem equal 10px and the sums easy: 24px is 2.4rem. Enter 10 as the root font size and everything on the page follows, including the table on the side. Write 62.5% in your CSS and not 10px. A percentage still grows when a reader picks a larger default font, and a fixed 10px does not.

## Media queries play by their own rule

In a media query, rem ignores your html font size and uses the browser's default. So 768px is 48rem there even with a 10 px root. The stylesheet converter knows this. On a 10 px root it turns padding: 24px into 2.4rem and (min-width: 768px) into 48rem in the same run.

## What the stylesheet mode leaves alone

- Comments, quoted strings and anything inside url().
- Class and variable names, so .card-24px keeps its name.
- Hairlines. Keep values up to is set to 1, and a 1px border stays 1px.

Line comments that start with // belong to Sass, not to CSS, so px values inside them do get converted. The box handles up to 200,000 characters at a time.

## When px is the better choice

Use rem for text and for spacing that should grow with text. Borders, shadows and the size of a bitmap icon usually look better in px, because they should not swell when somebody raises their font size.`,
	features: [
		"px, rem and em boxes that update each other",
		"Rewrites a pasted stylesheet in either direction",
		"Converts media queries at 16 px, whatever root you set",
		"Leaves names, comments, strings and url() untouched",
		"Keeps borders up to a size you choose in px",
		"Table of 21 common sizes that follows your root font size",
	],
	howToUse: {
		name: "How to convert px to rem",
		steps: [
			{ name: "Set the root", text: "Leave Root font size (px) at 16, or enter 10 if your stylesheet uses the 62.5% method." },
			{ name: "Type one value", text: "Put 24 in Pixels (px). Copy rem puts 1.5rem on the clipboard." },
			{ name: "Or paste your CSS", text: "Choose px to rem or rem to px, paste into Your CSS and read the result in Converted CSS." },
			{ name: "Check the count", text: "The line above the result says how many values changed and how many stayed in px. Then press Copy CSS." },
		],
	},
	faqs: [
		{ question: "What is 16px in rem?", answer: "1rem at the default root size. 14px is 0.875rem, 18px is 1.125rem and 20px is 1.25rem." },
		{ question: "How do I convert rem back to px?", answer: "Multiply by the root font size: 1.5rem × 16 = 24px. Type in the rem box, or use the rem to px tab for a stylesheet." },
		{ question: "Should I use rem or em for padding?", answer: "em ties the padding to the element's own text, which suits buttons that come in several sizes. rem keeps it the same across the page." },
		{ question: "Why is 0px turned into 0rem and not 0?", answer: "Because a bare 0 is not allowed inside some calc() sums. 0rem is valid everywhere." },
		{ question: "How many decimals does it keep?", answer: "Up to five. That is far below what a screen can show, even at a large root size." },
		{ question: "Does it work with Sass, Less or Tailwind?", answer: "It reads Sass and Less files as text, so variables such as $gap: 24px are converted. Tailwind class names in HTML are not converted." },
	],
	seoDescription: "Convert px to rem and em with any root font size, or paste a whole stylesheet. 24px is 1.5rem at 16px. Media queries and 1px borders handled properly.",
};
