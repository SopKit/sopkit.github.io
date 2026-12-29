import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A HEX color is three numbers written in base 16. Split #FF6432 into FF, 64 and 32, read each pair as a number from 0 to 255, and you have rgb(255, 100, 50). Paste a code here and the RGB value, a swatch and the sum behind each pair appear at once.

## Reading a pair by hand

The first digit counts sixteens and the second counts ones. A to F stand for 10 to 15. So 64 is 6 × 16 + 4 = 100, and FF is 15 × 16 + 15 = 255, the largest value a pair can hold.

A few pairs are worth knowing by heart. 80 is 128, close to half. 33, 66, 99 and CC are 51, 102, 153 and 204, steps of a fifth.

## Codes with 3, 4 or 8 digits

- 3 digits are shorthand. Each one is doubled, so #F63 is #FF6633, which is rgb(255, 102, 51). It is not #F63000.
- 8 digits add opacity as the last pair. #FF643280 is rgba(255, 100, 50, 0.5), since 80 is 128 of 255.
- 4 digits are the same thing in shorthand.

Some Android and Windows code puts opacity first, as in #80FF6432. Browsers read that as a different color, so move the first pair to the end before you paste it.

## Which form to paste where

CSS takes rgb(255, 100, 50) and the newer rgb(255 100 50) alike. Numbers only suits design programs with three boxes, and scripts that build the color themselves. Percentages help with software that counts from 0 to 1 or 0 to 100: 100 of 255 is 39.2%.

## Limits

HEX and RGB describe the same sRGB colors, so nothing is lost in the change. Paint, ink and thread numbers are another matter. No formula turns a HEX code into an exact Pantone or CMYK recipe, because the result depends on the ink and the paper.`,
	features: [
		"Accepts 3, 4, 6 and 8 digit codes, with or without the #, and 0x values from code",
		"Shows the sum for red, green and blue separately",
		"Copies rgb(), the space-separated form, plain numbers, percentages or HSL",
		"Swatch over a checkerboard, so see-through colors look see-through",
		"Names the wrong character or the digit count when a code cannot be read",
	],
	howToUse: {
		name: "How to convert HEX to RGB",
		steps: [
			{ name: "Paste the code", text: "Put it in HEX code. Quotes and a trailing semicolon from a stylesheet are ignored." },
			{ name: "Or pick a color", text: "Select the color square to open the color picker of your browser." },
			{ name: "Copy the RGB", text: "Copy RGB takes the main result. Each line under Same color, other forms has its own Copy button." },
		],
	},
	faqs: [
		{ question: "What is #FFFFFF in RGB?", answer: "rgb(255, 255, 255), which is white. #000000 is rgb(0, 0, 0), black." },
		{ question: "Does the case of the letters matter?", answer: "No. #ff6432 and #FF6432 are the same color." },
		{ question: "How do I convert #FFF?", answer: "Double each digit to get #FFFFFF, then read the pairs. The page does this for you and says so under the result." },
		{ question: "What do the last two digits of an 8 digit code mean?", answer: "Opacity, from 00 for invisible to FF for solid. 80 is about half." },
		{ question: "Why are there 16.7 million HEX colors?", answer: "Each of the three pairs has 256 values, and 256 × 256 × 256 is 16,777,216." },
	],
	seoDescription: "Convert a HEX color code to RGB and see the sum for each pair. Reads 3, 4, 6 and 8 digit codes, including opacity, and copies rgb(), HSL or percent.",
};
