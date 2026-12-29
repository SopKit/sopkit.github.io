import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This optimizer makes SVG files smaller by removing what drawing programs leave behind and by writing numbers more briefly. Choose a file or paste the markup, press Optimize SVG, and you get the shorter code, a preview and a line that says how many bytes were saved.

The built-in example shows the effect. It is a small Inkscape drawing of a star on a blue card with 713 bytes. The result has 288 bytes, 59.6% less. The report says what was dropped: one metadata element, one unused attribute and three editor attributes.

## What gets removed or shortened

- Comments, except licence comments that begin with an exclamation mark.
- Metadata and the private data of Inkscape, Sodipodi, Illustrator, Sketch and Figma.
- Namespace declarations that nothing uses.
- Decimal places beyond the number you set, spaces and repeated letters in paths.
- Long color notations: #ffcc00 inside an attribute becomes #fc0.

## What is never touched

Many optimizers break files by being too eager. This one keeps the viewBox, every id that a gradient, mask, clip path, link, style rule or animation refers to, all style colors, and both kinds of animation, CSS and SMIL. If an animation morphs one path into another, the paths stay as written, since rounding could give them different numbers of points.

We ran it on 523 SVG files from Linux icon sets and open source packages and compared pictures before and after. None changed visibly, none lost its viewBox, none grew, and together they shrank by about a quarter.

## Choosing the decimal places

The setting counts digits after the point in the units of the drawing, so the right number depends on the viewBox.

- Icon with a viewBox of 24 × 24: keep 3. With 1, curves become visibly uneven.
- Illustration about 1000 units wide: 1 or 2 is enough.
- Map or technical drawing shown at high zoom: 3 or 4.

When a group is scaled up inside the file, extra digits are kept there automatically, because the scaling would enlarge the rounding error.

## The three switches

Remove scripts and event handlers is on by default. Leave it on for files from other people, and turn it off for an interactive chart that needs its script. Remove ids that nothing in the file uses is off, because your page's own CSS or JavaScript may refer to them. Remove width and height, keep viewBox makes the picture fill its container; without a viewBox the size is kept and a note tells you so.

## Limits

- Photos embedded in an SVG stay as they are and usually make up most of the bytes. Compress them before you embed them.
- Text stays text. If the font is missing on another computer it will look different, so convert it to paths in the drawing program if that matters.
- Hidden layers are kept, since a script or style could show them.
- Servers normally send SVG compressed with gzip or Brotli, so the saving over the network is smaller than the saving on disk.`,
	features: [
		"Removes comments, metadata, editor data and unused namespaces",
		"Rounds coordinates to 0 to 6 decimal places and shortens path data",
		"Keeps the viewBox, referenced ids, style colors and animations",
		"Removes scripts and event handlers unless you switch that off",
		"Works with a file or with pasted markup, and adds a missing xmlns so the result opens as a file",
		"Report with bytes before and after and a list of what was removed",
	],
	howToUse: {
		name: "How to optimize an SVG file",
		steps: [
			{ name: "Add the SVG", text: "Choose a file, or paste code into the SVG markup box and leave the file box empty." },
			{ name: "Set the precision", text: "Leave Decimal places in coordinates at 3 for icons, or lower it to 1 or 2 for large drawings." },
			{ name: "Check the switches", text: "Keep Remove scripts and event handlers on unless the picture is interactive." },
			{ name: "Optimize", text: "Press Optimize SVG, read the Result and compare the preview with your original." },
			{ name: "Take the code or the file", text: "Copy puts the markup on the clipboard, and Download saves it with .min.svg at the end of the name." },
		],
	},
	faqs: [
		{ question: "Does optimizing an SVG reduce its quality?", answer: "With 3 decimal places, the difference is far below one pixel for normal files. Very low precision can bend small curves, so look at the preview if you choose 0 or 1." },
		{ question: "Why did my file get only a few percent smaller?", answer: "It was probably exported cleanly or optimized before. Files with long embedded images or a lot of text also have little that can be shortened." },
		{ question: "Will my gradients and masks still work?", answer: "Yes. Every id that something in the file refers to is kept, including references from style rules and animations." },
		{ question: "What does the message about invalid SVG XML mean?", answer: "The browser could not read the file, usually because of an unclosed tag, an unescaped & or a cut-off end. The message gives the line and column to look at." },
		{ question: "Is this the same as SVGO?", answer: "No, it is a smaller tool with safe steps only. SVGO has more transformations, such as merging paths, and can reach smaller sizes with settings that need more care." },
		{ question: "Can I use the result directly in HTML or React?", answer: "In HTML, yes. In React, attribute names such as stroke-width must be written as strokeWidth, which this tool does not do." },
	],
	seoDescription: "Make SVG files smaller without losing the viewBox, ids in use or animations. Set the decimal places, see the bytes saved, and copy or download the code.",
};
