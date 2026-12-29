import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type red, green and blue from 0 to 255 and get the HEX code for the same color: 255, 100, 50 is #FF6432. You can also paste a whole CSS value such as rgba(255, 100, 50, 0.5) and the boxes fill themselves.

## How a number becomes two digits

Divide by 16. The whole part is the first digit and the remainder is the second, with 10 to 15 written as A to F. For green, 100 ÷ 16 is 6 with 4 left over, so the pair is 64. For red, 255 ÷ 16 is 15 with 15 left over, so FF.

A value below 16 still needs two digits. 5 is 05, not 5. Leaving out that zero shifts every digit after it, and it is the usual reason a hand-made code comes out with five digits or the wrong color. rgb(5, 100, 50) is #056432.

## Values that are not whole numbers

Design tools sometimes export 127.5 or 50%. HEX has no room for fractions, so the page rounds to the nearest whole value and says that it did: 50% is 127.5, which becomes 128, or 80. Converting that back gives 50.2%.

Anything below 0 or above 255 gets an error. Cutting 300 down to 255 without a word would hide a mistake in the source.

## Adding opacity

Opacity runs from 0 to 1 and becomes a fourth pair. Half is 80, so rgba(255, 100, 50, 0.5) is #FF643280. All current browsers accept eight digits. Email programs and older office software may not, so for those leave Opacity at 1 and use the six digit code.

## When a short form exists

If the two digits inside each pair are the same, the code can be cut to three: rgb(255, 102, 51) is #FF6633, or #F63. Only 4,096 colors can be written this way, and the page lists the short form when there is one.

## Screens and phones

The code names an sRGB color. The same #FF6432 can look warmer or duller on another display, and that comes from the screen, not from the conversion.`,
	features: [
		"Separate boxes for red, green, blue and opacity",
		"Paste box that reads rgb(), rgba(), spaces, commas and percentages",
		"Adds the fourth pair only when the color is see-through",
		"Shows the division behind each pair of digits",
		"Offers the three digit short form when the color has one",
		"Names the box with an out-of-range number instead of cutting it to 255",
	],
	howToUse: {
		name: "How to convert RGB to HEX",
		steps: [
			{ name: "Enter the three numbers", text: "Fill in Red, Green and Blue. Leave Opacity at 1 for a solid color." },
			{ name: "Or paste the CSS", text: "Drop a full rgb() or rgba() value into Or paste a CSS color." },
			{ name: "Check the swatch", text: "The square shows the color. Select it to choose another one by eye." },
			{ name: "Copy", text: "Copy HEX takes the code with the #. The lines below give it without the # or in lowercase." },
		],
	},
	faqs: [
		{ question: "What is rgb(0, 0, 0) in HEX?", answer: "#000000, black. rgb(255, 255, 255) is #FFFFFF, white." },
		{ question: "What is rgb(128, 128, 128) in HEX?", answer: "#808080, a middle gray." },
		{ question: "How do I write rgba in HEX?", answer: "Multiply the opacity by 255, round it, and add it as a fourth pair. An opacity of 0.5 gives 128, which is 80." },
		{ question: "Should I use HEX or RGB in CSS?", answer: "Both give the same color. HEX is shorter to paste, and RGB is easier to change from a script or to read as amounts of light." },
		{ question: "My numbers run from 0 to 1. What do I do?", answer: "Multiply each by 255, or by 100 and add a percent sign. 0.392 is 39.2%, which is 100." },
	],
	seoDescription: "Convert RGB to a HEX color code. Paste rgb() or rgba(), or type three numbers. Adds opacity as a fourth pair and flags anything outside 0 to 255.",
};
