import type { ManualToolContent } from "../../tool-manual-content";

// Checked against src/lib/svg/inspect.ts and SvgViewerTool.tsx, with an SVG that holds a script, an onclick and an outside image.
export const content: ManualToolContent = {
	whatItIs: `Open an SVG file or paste its code to see the picture, its size and what is inside it. The viewer never runs scripts from the file, tells you if there are any, and can save a copy without them.

## An SVG is a text file

A photo is a grid of pixels. An SVG is a list of instructions such as "draw a circle here, fill it blue", written in XML. That is why it stays sharp at any size, and why you can change a color in the code field and see the picture follow at once.

It is also why an SVG from a stranger deserves a second look. The format allows scripts, event handlers and links to outside pictures. A browser ignores all of that when the file is used in an img element, but it runs if the same code is pasted into a page or if the file is opened directly in a tab.

## Example: a file with three problems

We pasted a 227 byte SVG with a teal rectangle, a script, an onclick attribute and a one pixel image from example.com. The page showed the rectangle and nothing else happened. Under Safe to put in a web page? it listed:

- Contains a script.
- Has event code: onclick.
- Loads from outside the file: https://example.com/pixel.png.

The file from Download cleaned SVG still had the rectangle, and the script, the event code and the outside address were gone.

## What the report means

- Size on a page: the size a browser uses if your HTML and CSS do not give one. It comes from width and height, or from viewBox if these are missing.
- viewBox: the coordinate system of the drawing. Without it, the picture does not scale when you make it larger or smaller; it gets cut off or leaves empty space.
- Elements: how many shapes, groups and texts the file has. Thousands of paths usually mean a traced photo.
- Colors written in the file: every fill and stroke, handy for finding a brand color.

## Text in an SVG

If letters are stored as text and not as shapes, they need the font on the device of the person who looks at them. A logo can therefore look wrong elsewhere although it looks right on your machine. Convert text to paths in your drawing program before you send such a file out.

Compressed files with the ending .svgz open as well.`,
	features: [
		"Opens SVG and SVGZ files or pasted code, and redraws while you edit",
		"Preview on a checkerboard, white or black ground, with zoom",
		"Report of size, viewBox, elements, colors, title and file size",
		"Warning for scripts, event code, embedded HTML and outside addresses",
		"Cleaned copy that keeps the styles and shapes",
		"Copy as a data URI for use in CSS or HTML",
	],
	howToUse: {
		name: "How to open and check an SVG file",
		steps: [
			{ name: "Open the file", text: "Drop it on the page, click to choose it, or paste the code into SVG code." },
			{ name: "Look at it", text: "Zoom in on fine lines and switch Background to Black or White to find parts that vanish." },
			{ name: "Read the report", text: "What is in the file lists the size and the colors, and Safe to put in a web page? lists everything that could run or load." },
			{ name: "Save or copy", text: "Use Download cleaned SVG before you put a foreign file into your site, or Copy as data URI for a style sheet." },
		],
	},
	faqs: [
		{ question: "Can an SVG contain a virus?", answer: "It can contain JavaScript, which runs if the file is opened directly in a browser or pasted into a web page. As an ordinary image on a page it cannot run anything." },
		{ question: "Why is my SVG blank?", answer: "Common reasons are white shapes on a white ground, a viewBox that points past the drawing, or a missing xmlns attribute. Try the Black background first; a missing xmlns is added here and reported." },
		{ question: "How do I get a PNG from it?", answer: "Use the SVG to PNG converter, where you can also set the pixel size." },
		{ question: "Does cleaning change how the picture looks?", answer: "Shapes, gradients and styles stay. Pictures loaded from another server and HTML inside the drawing disappear, so check the preview if the file used them." },
		{ question: "Is cleaning the same as optimizing?", answer: "No. Cleaning takes out what is unsafe. The SVG optimizer makes the file smaller by dropping comments, editor data and needless digits." },
	],
	seoDescription: "View an SVG without running its scripts. See size, viewBox, colors and elements, edit the code live, and save a copy with scripts and trackers removed.",
};
