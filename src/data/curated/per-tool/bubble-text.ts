import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Bubble text puts every letter in its own circle: Ⓑⓐⓚⓔ Ⓢⓐⓛⓔ. This page makes four versions from what you type, outlined circles, filled circles, outlined squares and filled squares, and you copy the one you like into a post, a chat or a numbered list.

## What each set contains

- Bubble outline has capitals, small letters and digits. It is the only complete set.
- Bubble filled has capitals and digits. Small letters turn into capitals: 🅑🅐🅚🅔 🅢🅐🅛🅔.
- Square outline and Square filled have capitals only. Digits are left plain, so "Bake Sale 25" ends in an ordinary 25.

Digits are circled one by one, so 25 becomes ②⑤ and not a single bubble. Unicode does have ready-made ⑩ to ⑳ and up to ㊿, which you can copy from a character list for numbered steps.

## The red squares

If your filled squares come out partly red, nothing is broken. The filled A, B and O squares are also the emoji for blood types, and the filled P is the parking sign. Phones may draw those four as coloured emoji and the others as black symbols, so 🅱🅰🅺🅴 mixes two styles. There is no reliable way to prevent it from the text itself. Filled circles do not have this problem, because none of them doubles as an emoji.

## Good and bad uses

Circled letters began as labels for lists, map keys and answer options, and they still work for that: Ⓐ, Ⓑ and Ⓒ beside three choices are quick to spot. A single word as a heading or a sticker-like greeting is fine too.

Whole sentences are not. Every letter has the same round outline, so words lose the shape that lets us read fast, and at phone size the thin outlines blur. Software that reads aloud may say "circled latin capital letter B" for each bubble. A player name in bubbles is also hard for others to type or report.

Each bubble counts as 2 characters on X. "Bake Sale 25" needs 22 in circles and 20 in squares, against 12 in plain text.`,
	features: [
		"Outlined and filled circles, outlined and filled squares",
		"Circled digits 0 to 9 in both circle styles",
		"Says which digits or letters have no version in a style",
		"Copies each style separately, line breaks included",
		"Adds accents next to the bubble for letters such as é",
	],
	howToUse: {
		name: "How to make bubble letters",
		steps: [
			{ name: "Type a short text", text: "One to three words in Your text work best." },
			{ name: "Pick circles or squares", text: "Use Bubble outline if you need small letters. Use a filled style for more contrast at small sizes." },
			{ name: "Copy and test", text: "Press Copy, paste, and look at it on a phone. Watch for red A, B, O or P in the filled squares." },
		],
	},
	faqs: [
		{ question: "Why are some of my square letters red?", answer: "Filled A, B, O and P are also emoji, for blood types and parking, and phones may draw them in colour. Use the filled circles for an even look." },
		{ question: "Is there bubble text with lowercase letters?", answer: "Yes, the outlined circles. The filled circles and both square sets exist only as capitals." },
		{ question: "How do I type a circled number such as ①?", answer: "Type the digit in the box and copy the circle version. In Word on Windows you can also type 2460 and press Alt+X for ①." },
		{ question: "How do I change bubble letters back to normal?", answer: "Paste them into the fancy text to plain text page on this site. Filled circles and squares come back as capitals, because they never had small letters." },
		{ question: "Can I get puffy balloon letters for a poster?", answer: "Not here. These are small text symbols. For big rounded lettering, use a bubble-style font in a design program." },
	],
	seoDescription: "Put letters and numbers in outlined or filled circles and squares to copy and paste, and learn why filled A, B, O and P may turn red on phones.",
};
