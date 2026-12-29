import type { ManualToolContent } from "../../tool-manual-content";

// Checked against the goldenRatio entry in src/lib/engines/design.js and tests/unit/golden-ratio.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Enter one length and this calculator splits it by the golden ratio, 1.618 to 1. It works from the whole length, from the longer part or from the shorter part, in any unit.

Two parts are in the golden ratio when the whole relates to the longer part as the longer part relates to the shorter one. The exact number is (1 + √5) / 2, about 1.618034, and it is written with the Greek letter φ.

## Example: a page 800 pixels wide

- Longer part: 494.427
- Shorter part: 305.573
- Check: 800 / 494.427 = 1.618, and 494.427 / 305.573 gives the same

So a layout of 800 pixels could have a text column of about 494 and a side column of about 306. In CSS you do not need the pixels at all: grid-template-columns: 1.618fr 1fr; keeps the proportion at every width. A picture 800 wide would be 494 high for a golden rectangle.

## Doing it without the page

From the whole length, multiply by 0.618 for the longer part and by 0.382 for the shorter. From the longer part, multiply by 1.618 for the whole and by 0.618 for the shorter. The figures 0.618 and 0.382 add up to one.

## A series of sizes

The tool also lists a series in which each value is the one before it divided by 1.618. Starting from a shorter part of 16, it runs 41.89, 25.89, 16, 9.89 and so on. Some designers take heading sizes from such a row. The jumps are large, though: two steps above 16 pixel text you are already at 42 pixels. For an app with many text sizes, a smaller factor such as 1.2 or 1.25 is easier to work with.

## How much is there to it?

The ratio is real mathematics. It appears in the regular pentagon, where a diagonal is φ times as long as a side, and the quotients of neighboring Fibonacci numbers come closer and closer to it: 21 / 13 is 1.615 and 89 / 55 is 1.618.

The claim that people find it more beautiful than other proportions is much weaker. Experiments since the 19th century have not given a clear answer, and many of the famous examples, such as the Parthenon, depend on where one chooses to measure. Use it as a quick way to decide on a proportion and not as proof that a layout is right.`,
	features: [
		"Start from the whole, the longer part or the shorter part",
		"Drawing of the split with both lengths, saved as SVG",
		"Golden rectangle with your length as its width or as its height",
		"Series of 2 to 15 sizes, each 1.618 times smaller than the last",
		"Ready line of CSS for two columns in the golden ratio",
	],
	howToUse: {
		name: "How to divide a length by the golden ratio",
		steps: [
			{ name: "Say what you have", text: "Set What I know to Whole length, Longer part or Shorter part." },
			{ name: "Type the length", text: "Fill in Its length (any unit). Pixels, millimeters and meters all work, because only the proportion counts." },
			{ name: "Set the series", text: "Change Sizes in the series if you want more or fewer steps." },
			{ name: "Take the values", text: "Copy the numbers, the CSS line, or download the drawing." },
		],
	},
	faqs: [
		{ question: "What is 1000 divided in the golden ratio?", answer: "618.03 and 381.97. The first is 1000 divided by 1.618034, and the second is what remains." },
		{ question: "How is the golden ratio connected with Fibonacci numbers?", answer: "Divide a Fibonacci number by the one before it and you get close to 1.618. The further along the row, the closer it comes, but it never becomes exact, because φ is not a fraction." },
		{ question: "Is 16:9 a golden rectangle?", answer: "No. 16:9 is 1.778, clearly wider. 16:10 is 1.6 and comes near it." },
		{ question: "Is the rule of thirds the same thing?", answer: "No. Thirds place a line at 33.3% and 66.7% of a picture, while the golden ratio puts it at 38.2% and 61.8%." },
		{ question: "Should I round the results?", answer: "Yes, to whole pixels or millimeters. A difference of half a pixel in the proportion cannot be seen." },
	],
	seoDescription: "Split any length by the golden ratio 1.618, from the whole or from either part. Get the drawing, a golden rectangle, a series of sizes and a CSS line.",
};
