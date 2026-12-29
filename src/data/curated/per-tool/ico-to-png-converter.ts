import type { ManualToolContent } from "../../tool-manual-content";

// Checked with a four-size icon and a hand-built 4, 8 and 24-bit icon; the PNGs
// were compared with what the Pillow library decodes from the same files.
export const content: ManualToolContent = {
	whatItIs: `Convert an ICO file to PNG and get every size inside it, not only one. An icon file is a small container: the same picture is stored several times, for the browser tab, the taskbar and the desktop. This tool opens the container, shows each picture with its size, and saves the ones you want with transparency kept.

A test icon with four pictures was listed as 256 × 256, 48 × 48, 32 × 32 and 16 × 16, each with its own Save button. All four PNGs were identical, pixel for pixel, to what a separate image library reads from the same file.

## Pick the largest and shrink it yourself

The first picture in the list is the largest and is marked as such. Take that one unless you need an exact small size, because enlarging a 16-pixel icon only gives you big blurry squares.

256 × 256 is the most the format's size field can express: width and height get one byte each, and 0 stands for 256. If you need a 512 or 1024 pixel logo, the ICO does not contain it. Look for the original SVG or PNG.

An old favicon.ico may hold nothing above 16 or 32 pixels. The list tells you at once.

## Bitmaps, PNGs and masks

Each picture is stored in one of two ways, and the tool names it next to the size:

- As a PNG. This has been used since Windows Vista, mainly for the 256-pixel version. It is copied out as it is.
- As a bitmap, in 1, 4, 8, 16, 24 or 32-bit color. Older bitmaps have no real transparency. They come with a mask of one bit per pixel, on or off, and the tool turns that mask into transparent pixels.

That on-or-off mask is why old icons have jagged edges against a colored background. The jaggedness is in the file. Only 32-bit pictures can have soft edges.

## Files that are not what they say

Some websites serve a PNG under the name favicon.ico. Browsers do not mind, but converters often refuse it. Here it is recognized, and you are told that the file is really a PNG with one picture. A JPG renamed to .ico is turned down with a message.

Cursor files ending in .cur have nearly the same structure and open too. The click point that a cursor stores is not carried over, since PNG has no place for it.`,
	features: [
		"Lists every picture inside the icon with its size, color depth and storage type",
		"Saves any single size as PNG, or all of them in a ZIP",
		"Keeps transparency, including the one-bit masks of old bitmap icons",
		"Copies pictures that are already PNG without re-encoding them",
		"Opens .cur cursors and PNG files that carry an .ico name",
		"Takes several icon files at once",
	],
	howToUse: {
		name: "How to convert ICO to PNG",
		steps: [
			{ name: "Open the icon", text: "Drop one or more files on Choose an ICO file." },
			{ name: "Compare the sizes", text: "Each picture is shown on a checkered background, so you can see what is transparent." },
			{ name: "Save", text: "Press the Save button under the size you need. The largest one is highlighted. Save all as ZIP takes the whole set." },
		],
	},
	faqs: [
		{ question: "How do I get a website's favicon as a PNG?", answer: "Open the site's address with /favicon.ico at the end, save the file and drop it here. If that address gives nothing, the site uses an icon under another name." },
		{ question: "Why is my converted icon so small?", answer: "The file holds only small pictures. The sizes in the list are all there is, and enlarging them does not bring back detail." },
		{ question: "Which size should I choose?", answer: "The largest, for almost everything. Choose 32 or 16 pixels only when a program asks for that size, since small versions are sometimes drawn by hand to stay readable." },
		{ question: "Can I extract an icon from an EXE or DLL?", answer: "No. Icons inside programs are stored in another structure. Extract the .ico with a resource editor first." },
		{ question: "Is a PNG allowed as a favicon?", answer: "Yes, current browsers accept a PNG named in a link tag. An ICO is still useful for old browsers and for Windows shortcuts." },
		{ question: "Does it convert PNG back to ICO?", answer: "No, this goes one way only. The favicon generator on this site makes a set of icon files from a picture." },
	],
	seoDescription: "Open an ICO or CUR file, see every size inside, and save one or all as PNG with transparency kept. Reads old bitmap icons as well as 256 px ones.",
};
