import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Make a repeating background pattern and take it as CSS, as an SVG or as a PNG. There are eleven patterns: dots, polka dots, grid lines, stripes, crossed lines, checkerboard, waves, zigzag, triangles, honeycomb and plus signs.

## CSS or a picture?

For a web page take the CSS. It adds a few lines to your stylesheet, stays sharp on every screen, and you can change a colour later without opening a graphics program. The dots, for example, are only this:

background-image: radial-gradient(circle, #9c49eb 3px, transparent 3.5px);
background-size: 24px 24px;

One dot is described, and the browser repeats it every 24px. The half pixel between 3 and 3.5 makes the edge smooth.

For slides, print, a document or a phone wallpaper take the PNG or SVG, in any size up to 4096 × 4096.

## Two ways the code is written

Gradients can draw dots, straight lines and squares. They cannot draw a wave or a six-sided cell. For waves, zigzag, triangles, honeycomb and plus signs the code holds a small SVG tile, written inside the url(). It is still pure CSS for you: one class to paste, no file to upload, no request to a server.

## Making tiles meet

If you use the PNG as a tile and repeat it, its width and height must be a whole number of repeats. With Repeat every at 24px, 480 × 240 joins without a line and 500 × 250 does not. Honeycomb and triangles are taller or flatter than wide, so take the CSS for those, where the tile has the right size already.

Slanted stripes are the special case. The CSS makes them as one long gradient over the whole element, not as a small tile, so they have no joins at any angle.

## Patterns under text

The tool shows the contrast between pattern and background. The default dots have 3.47:1, which is lively and suits an empty banner. The graph paper preset has 1.42:1, and text on it is easy to read. As a rule, the closer to 1:1, the calmer.

Large, fine, high-contrast stripes flicker when the page scrolls, and some people get headaches from them. Use them on small areas, or choose two colours that are near each other.`,
	features: [
		"Eleven patterns with adjustable repeat, line width and two colours",
		"Any angle for stripes and crossed lines",
		"CSS class that needs no image file",
		"SVG and PNG downloads up to 4096 × 4096 px",
		"Contrast between pattern and background shown",
		"Presets such as graph paper, candy stripes and honeycomb",
	],
	howToUse: {
		name: "How to make a background pattern",
		steps: [
			{ name: "Choose a pattern", text: "Pick one from the Pattern list or press a preset." },
			{ name: "Set size and colours", text: "Change Repeat every and Dot size or line width, then the Pattern colour and Background colour." },
			{ name: "Copy the CSS", text: "Press Copy and give your section the class pattern." },
			{ name: "Or save a picture", text: "Set Image width and Image height, then press Download PNG or Download SVG." },
		],
	},
	faqs: [
		{ question: "How do I make the background see-through?", answer: "Delete the background-color line from the CSS. The space between the shapes is already transparent." },
		{ question: "How do I put a pattern over a photo?", answer: "List both in one line, the pattern first: background-image: radial-gradient(...), url(photo.jpg). Give background-size two values as well, for example 24px 24px, cover." },
		{ question: "Can I print it?", answer: "Yes, take the SVG for sharp edges at every size. Browsers leave CSS backgrounds out when they print a page, unless the visitor turns them on." },
		{ question: "Can I use the patterns in commercial work?", answer: "Yes. They are plain geometry drawn from your settings, with no stock graphics in them." },
		{ question: "Why do my thin lines look blurred?", answer: "Lines on an angle or with half pixels are smoothed. Use whole numbers, and 0 or 90 degrees for the sharpest result." },
	],
	seoDescription: "Make dots, grids, stripes, checks, waves, honeycomb and more. Copy the pattern as CSS without an image file, or save it as SVG or PNG up to 4096 px.",
};
