import type { ManualToolContent } from "../../tool-manual-content";

// Checked with SVGs that state their size in pixels, in millimetres, only by viewBox
// and not at all, plus one with broken code and one without the xmlns attribute.
export const content: ManualToolContent = {
	whatItIs: `Convert an SVG to PNG at any size you like. The drawing is rendered again at the size you pick, so a 24-pixel icon can become a sharp 1200-pixel picture, and areas without a fill stay transparent.

## Choose the size first

An SVG is a list of shapes, not a grid of pixels. A PNG is a grid, so this is the moment when the pixel size gets fixed. Leaving it at "Original size" is the usual reason for a tiny or blurry result.

Take an icon whose file says viewBox="0 0 24 24" and nothing else. At its original size it gives a PNG of 24 × 24 pixels. Set the width to 512 and the same file gives 512 × 512 pixels in 7.1 KB, with clean edges. At 1200 it is 32.1 KB.

You can also go 2, 4 or 8 times larger. If you type both a width and a height, the drawing fits inside that box and keeps its shape. A 120 × 80 drawing with the width set to 1200 becomes 1200 × 800.

Do not enlarge the PNG afterwards in another program. Come back here and render it larger.

## Where the original size comes from

- width and height in the file are used when they are there. Millimetres, centimetres and inches are counted at 96 pixels per inch, so 50 × 25 mm gives 189 × 94 pixels.
- Without them, the viewBox decides.
- With neither, the drawing area is 300 × 150, the same as in a browser, and parts may be cut off. The tool warns you when this happens.

## Text and linked pictures

Two things can look different from the drawing program.

Text uses a font on your device. If the design needs a font you do not have, or loads one from the web, another font takes its place. Convert the text to outlines before you export the SVG and it will look right everywhere.

Pictures that are only linked by a web address are missing from the PNG, because the browser does not load outside files while drawing an SVG. Embed them in the file instead.

An animated SVG gives a still picture. Scripts inside the file never run.

## If the file will not open

SVG is code, and one unclosed tag stops every browser from drawing it. The tool says so and does not hand you an empty picture. A missing xmlns attribute, common in code copied out of a web page, is added for you.`,
	features: [
		"Renders at 2, 4 or 8 times the size, or at an exact width or height",
		"Keeps the transparent background",
		"Reads the size from width and height, from millimetres, or from the viewBox",
		"Repairs SVG code copied from a web page without its xmlns attribute",
		"Warns about web fonts, linked pictures and drawings without a size",
		"Also saves JPG, WebP and BMP, with a background color you choose",
	],
	howToUse: {
		name: "How to convert SVG to PNG",
		steps: [
			{ name: "Add the drawings", text: "Drop one or more files on Choose SVG files. Each one is drawn right away at its own size." },
			{ name: "Pick a size", text: "Under Size choose 2, 4 or 8 times larger, or Set width or height to type the pixels you need." },
			{ name: "Check the notes", text: "A line under the picture tells you if a font or a linked image could not be used." },
			{ name: "Save the PNG", text: "Press Download. With several drawings, one button saves them together in a ZIP." },
		],
	},
	faqs: [
		{ question: "Which size should I use for a logo?", answer: "Take twice the size at which it will be shown, so it stays crisp on high-density screens. For a logo shown 300 pixels wide, export 600." },
		{ question: "Why is my PNG only 24 pixels wide?", answer: "Because the SVG describes a 24-pixel icon. Set a larger width under Size and it is drawn again without any blur." },
		{ question: "How do I get a white background instead of a transparent one?", answer: "Save as JPG and leave the color at white. PNG output always keeps the transparency." },
		{ question: "Can I print the PNG?", answer: "Yes, if it has enough pixels. Multiply the printed width in inches by 300, so a 4-inch logo needs a width of 1200." },
		{ question: "What is the largest PNG it can make?", answer: "16,384 pixels on the longer side and 120 megapixels in total. Your browser may give up earlier on a phone." },
		{ question: "Can I turn a PNG back into an SVG?", answer: "Not by converting. The shapes are gone once the picture is a grid of pixels, and a tracing program can only guess them." },
	],
	seoDescription: "Convert SVG to PNG with a transparent background. Pick 2, 4 or 8 times the size or an exact width, and the drawing is rendered fresh, so edges stay sharp.",
};
