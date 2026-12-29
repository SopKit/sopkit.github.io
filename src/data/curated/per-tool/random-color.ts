import type { ManualToolContent } from "../../tool-manual-content";

// Written from RandomColorTool.tsx and src/lib/random/colors.ts. Conversions are checked in tests/unit/random-color.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Press New colors and five random swatches appear, each with its HEX, RGB and HSL code ready to copy. Press Keep on one you like and the next press replaces only the others, so you can build a set one color at a time.

## Any color, or a mood

Any color picks from all 16,777,216 colors a normal screen can show, each with the same chance. In practice most of them look muddy, because pure and very light colors are a small part of that space. The other settings limit the draw:

- Vivid keeps saturation at 80% or more with medium lightness, for charts, stickers and buttons.
- Pastel stays between 80% and 90% lightness, for backgrounds and notes.
- Dark stays below about 26% lightness, for text, headers and night themes.

## The number on each swatch

Next to the code you see "white text 6.4:1" or something like it. That is the contrast between the color and black or white text, whichever is easier to read, measured with the formula in WCAG 2. The guideline asks for at least 4.5:1 for normal text and 3:1 for large text. For #2e4be8, white text reaches 6.4:1. For pure red, #ff0000, black text wins with 5.3:1, although many designers would reach for white.

Black or white always reaches at least 4.58:1 on any color, so you can put readable text on every swatch here.

## Three codes for one color

#2e4be8 is written in pairs of hexadecimal digits: 2e red, 4b green, e8 blue. In decimal that is rgb(46, 75, 232). As hsl(231, 80%, 55%) you can read it directly: a blue hue at 231 degrees, strong, slightly lighter than medium. HSL is the easiest to adjust by hand, for example by raising the last number for a lighter version. Its values are rounded to whole numbers here, so converting back can differ by one or two steps.

Random colors are a starting point for sketches, test data, avatars and drawing prompts. They do not follow any harmony rule. If you need colors that belong together, keep one swatch and take its code to a palette tool.`,
	features: [
		"1 to 50 colors per press",
		"HEX, RGB and HSL for each swatch, with copy buttons",
		"Keep button that holds a color while the rest change",
		"Vivid, pastel and dark settings besides fully random",
		"Contrast ratio for the more readable of black or white text",
	],
	howToUse: {
		name: "How to generate random colors",
		steps: [
			{ name: "Choose the kind", text: "Set Kind of color and How many." },
			{ name: "Draw", text: "Press New colors until something catches your eye." },
			{ name: "Hold the good ones", text: "Press Keep on a swatch, then draw again to change the rest." },
			{ name: "Copy", text: "Pick HEX, RGB or HSL under Copy as, then copy one swatch or all of them." },
		],
	},
	faqs: [
		{ question: "How many colors can it produce?", answer: "With Any color, 16,777,216: 256 levels each of red, green and blue. The moods use a smaller part of that." },
		{ question: "Why are so many random colors brownish or gray?", answer: "Random red, green and blue values are usually all in the middle, and that mixes to a dull tone. Choose Vivid to avoid it." },
		{ question: "Can I get the same colors again later?", answer: "Not from the generator. Copy the codes before you leave, because nothing is saved." },
		{ question: "What does 4.5:1 mean?", answer: "It is the contrast ratio that WCAG level AA asks for between normal text and its background. The scale runs from 1:1, the same color, to 21:1, black on white." },
		{ question: "Is each color equally likely?", answer: "Yes with Any color. One cryptographic random number from 0 to 16,777,215 is turned into the three channels." },
	],
	seoDescription: "Generate random colors with HEX, RGB and HSL codes. Keep the ones you like, limit the draw to vivid, pastel or dark, and see the text contrast of each.",
};
