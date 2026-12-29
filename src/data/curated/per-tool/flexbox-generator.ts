import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Set the flexbox properties of a container and its items, watch the boxes move, and copy the CSS. The preview has items of different height and width on purpose, because with five equal boxes half of these properties seem to do nothing.

## Which property does what

A flex container has a main direction. flex-direction: row runs along the line of text, column runs down.

- justify-content places the items along that direction
- align-items places them across it, inside their own line
- align-content places the lines themselves, and needs both wrapping and spare height
- gap is the space between items, never at the outer edge

This explains the most common surprise. Change flex-direction to column and justify-content now works up and down, so it stops centring from left to right.

## Nothing happens when I centre vertically

Then the container has no spare height. A box is only as tall as its content until you say otherwise. Set min-height here, for example 220px, and justify-content or align-items has room to work. The preset Centre one thing shows the whole recipe.

## The size of the items

Size of the items has four answers to four different needs:

- As large as their content suits menus and button rows
- Equal shares of the space writes flex: 1 1 0 with min-width: 0, so a long word cannot make one share larger
- Share the space, wrap below a width suits cards
- One fixed size, never shrink suits avatars and icons

## A worked example, and where Grid is better

Take five cards that share the space and wrap below 180px, with a gap of 16px, in a container 800px wide. Four of them become 188px wide. The fifth is alone on the second line and grows to the full 800px. That is how flexbox is meant to work: each line shares its own space and knows nothing about the line above. If the last card should stay as wide as the rest, use the grid generator, or accept a fixed size.

## Support

The code uses flex-start and flex-end, not the shorter start and end. The short names work in a flex container only since Chrome 93 and Safari 15.4. gap in flexbox came to iPhones with iOS 14.5; on older ones the items touch.`,
	features: [
		"Direction, wrapping, all three alignments, gap and minimum height",
		"Four ways to size the items, with the item CSS written for you",
		"Items with different content, so that every alignment can be seen",
		"One to sixteen items in the preview",
		"Presets for a centred box, toolbar, wrapping cards, equal columns and a stack",
		"CSS and HTML to copy, or a finished web page to save",
	],
	howToUse: {
		name: "How to make a flex layout",
		steps: [
			{ name: "Pick the nearest preset", text: "Toolbar, Cards that wrap, Equal columns, Centre one thing or Stack from the bottom." },
			{ name: "Set the direction", text: "Choose flex-direction and whether the items may wrap." },
			{ name: "Place the items", text: "Change justify-content and align-items. Give the container a min-height if nothing moves." },
			{ name: "Size the items", text: "Choose Size of the items and, for cards, the Item width." },
			{ name: "Take the code", text: "Press Copy next to the CSS. The class is called layout; rename it if you already use that name." },
		],
	},
	faqs: [
		{ question: "How do I centre a div with flexbox?", answer: "Give the parent display: flex, justify-content: center, align-items: center and a min-height. The preset Centre one thing writes exactly that." },
		{ question: "How do I push one item to the right?", answer: "Give it margin-left: auto. It takes all the free space on its left, and the items before it stay where they are." },
		{ question: "Why do my items shrink?", answer: "Flex items may shrink by default when the line is too short. Allow wrapping, or use the fixed size option, which writes flex: 0 0 followed by the width." },
		{ question: "Why does a long word break out of its column?", answer: "A flex item is never narrower than its longest word unless min-width: 0 is set. The option Equal shares of the space includes it." },
		{ question: "What does align-content do?", answer: "It moves whole lines, so it only shows when items wrap to two or more lines and the container is taller than they need." },
	],
	seoDescription: "Try flex-direction, justify-content, align-items, wrap and gap on boxes of different sizes, then copy the CSS. Shows why vertical centring needs a height.",
};
