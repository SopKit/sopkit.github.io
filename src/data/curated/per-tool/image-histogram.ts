import type { ManualToolContent } from "../../tool-manual-content";

// Counts checked against NumPy; brightness weights are the Rec. 709 ones used in src/lib/image/histogram.ts.
export const content: ManualToolContent = {
	whatItIs: `An image histogram counts how many pixels have each value from 0 (dark) to 255 (bright). This page draws one for brightness and one each for red, green and blue, and gives you the counts as a table.

## Reading the shape

The left end is black and the right end is white. The height of a bar says how many pixels have that value, not where they are in the picture.

- Most bars on the left: a dark picture. On the right: a bright one. Neither is wrong for a night scene or a snow field.
- A hump in the middle with empty ends: low contrast, a flat or hazy look.
- A tall bar right at 0 or 255: clipping. Those pixels lost their detail, and no slider brings it back.
- Gaps like a comb: the picture was edited after it had been stored with 8 bits per channel.
- One color shifted against the other two: a color cast.

## Numbers for a real picture

For our test drawing of 640 × 480 pixels the page wrote: brightness average 124.9, middle 113, from 65 to 240. Red reached 255, while green stopped at 237 and blue at 225. Pure black and pure white were both at 0.0%, so nothing was clipped in brightness, although red had touched its limit. That is the reason to look at the single channels: a red flower or a sunset can burn out in one color while the brightness curve looks harmless.

"Middle" is the median. Half of the pixels are darker and half are brighter. If it is far from the average, a few very bright or very dark areas pull the average to one side.

## Linear or logarithmic bars

A white background gives one enormous bar, and everything else shrinks to a flat line. Set Height of the bars to Logarithmic and the small values become visible again. The counts in the table are the same in both cases.

## Transparent pixels

A fully transparent pixel still carries a color, usually black. Counted along, it would fake a pile of shadows, so such pixels are left out unless you switch on Count fully transparent pixels too. If the picture has any transparency, a fifth chart shows the opacity.

Brightness here weighs the channels as in HD video: 21% red, 72% green, 7% blue. Photo editors use slightly different weights, so their curve may not match this one to the last pixel.`,
	features: [
		"Separate charts for brightness, red, green and blue, plus opacity where it matters",
		"Average, median, darkest and brightest value for each channel",
		"Share of pure black and pure white pixels to spot clipping",
		"Logarithmic scale that brings out rare values",
		"CSV table with all 256 values per channel",
		"Chart saved as a PNG on a white background",
	],
	howToUse: {
		name: "How to make a histogram of an image",
		steps: [
			{ name: "Add one image", text: "Drop it on the upload box. HEIC and TIFF work as well as JPG and PNG." },
			{ name: "Pick the scale", text: "Leave Height of the bars on Linear, or choose Logarithmic if a single bar dwarfs the rest." },
			{ name: "Press Draw the histogram", text: "The charts appear, with the figures in text below them." },
			{ name: "Take the data along", text: "Download the PNG of the charts, or the CSV with one row for each value." },
		],
	},
	faqs: [
		{ question: "What should a good histogram look like?", answer: "There is no ideal shape. Check only that detail you care about is not squeezed against the left or right edge." },
		{ question: "How do I see if a photo is overexposed?", answer: "Look for a tall bar at 255 and read the line Pure white. Several percent in the sky or in skin means that detail is gone there." },
		{ question: "Why do the red, green and blue charts differ from the brightness chart?", answer: "Brightness is a mix of all three, with green counting most. A single channel can be at its limit while the mix is not." },
		{ question: "What is in the CSV file?", answer: "One row for each value from 0 to 255, with the pixel counts for red, green, blue, alpha and brightness." },
		{ question: "Can I change the picture with the histogram?", answer: "No, this page only measures. To correct exposure or color, use an editor and then draw the histogram again." },
	],
	seoDescription: "Draw the histogram of an image for brightness, red, green and blue. Shows average, median and clipping, with counts for all 256 values as CSV.",
};
