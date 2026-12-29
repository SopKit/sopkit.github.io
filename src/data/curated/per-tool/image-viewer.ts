import type { ManualToolContent } from "../../tool-manual-content";

// Checked with PNG, TIFF and iPhone HEIC files, a 32 px icon and a cut-off PNG.
export const content: ManualToolContent = {
	whatItIs: `Open a picture and look at it closely: zoom, move around, rotate it, or fill the screen. This image viewer also opens formats that many computers and browsers do not show, such as HEIC from an iPhone, TIFF, JPEG XL and QOI.

## Moving around

The picture first appears whole. A photo of 1000 × 800 pixels showed at 67% on our test screen. Press 1 and it goes to 100%, where one pixel of the picture is one pixel of the page; press 0 to see all of it again.

- Zoom: the plus and minus keys, Ctrl with the mouse wheel, or two fingers on a touch screen
- Move: drag, or use the arrow keys
- Jump: a double-click goes to full size at that spot
- Turn: R rotates by a quarter turn
- Fill the screen: F, and Esc to leave

A plain scroll moves the page, not the picture, so you do not get stuck in the viewer.

## Pixels stay pixels

At high zoom levels the viewer shows hard squares and does not blur them. An icon of 32 × 32 pixels can be enlarged more than fourteen times to check single dots, which helps with pixel art, favicons and compression damage. Transparent areas show a checkered pattern, so a white logo with a clear background is not lost on a white page.

## Several files

Choose more than one picture and they become a small stack. Page Down and Page Up step through it, Home and End jump to the first and last one, and the line above the picture shows the name, the position, the size in pixels and the file size. If a file is broken, you get a message for that file and can go on to the next.

## Good to know

Only the current picture is held in memory at full size. Large HEIC and TIFF files take a moment, because the page decodes them itself. A 12-megapixel iPhone photo was no problem.

An animated GIF or WebP is shown as a still. For the single frames, use a frame extractor. SVG drawings are left out on purpose, as they have a viewer of their own on this site that keeps them sharp at any size.

The viewer changes nothing. Turning a picture here does not turn the file, and there is no save button.`,
	features: [
		"Opens JPG, PNG, WebP, GIF, AVIF, BMP, ICO, HEIC, TIFF, JPEG XL and QOI files",
		"Zooms with keys, Ctrl and the mouse wheel, a double-click or two fingers",
		"Shows single pixels as sharp squares at high zoom",
		"Steps through several pictures with Page Up and Page Down",
		"Rotates in quarter turns and fills the whole screen",
		"Shows size in pixels, file size and a pattern behind transparent parts",
	],
	howToUse: {
		name: "How to view an image",
		steps: [
			{ name: "Open the files", text: "Drop one or more on Choose pictures to look at." },
			{ name: "Zoom in", text: "Press plus or minus, or hold Ctrl and scroll. The 100% button shows the real size and Fit shows the whole picture." },
			{ name: "Look around", text: "Drag the picture or use the arrow keys. R rotates it and F fills the screen." },
			{ name: "Go to the next one", text: "Use the arrow buttons below the picture, or Page Down. Close all clears the list." },
		],
	},
	faqs: [
		{ question: "How can I open a HEIC file on Windows without installing anything?", answer: "Drop it here. The page decodes HEIC itself, so it does not matter whether your system or browser knows the format." },
		{ question: "Can I open a TIFF file in the browser?", answer: "Yes. Most browsers cannot show TIFF on their own, but this page can. For a TIFF with several pages you see the first one." },
		{ question: "What does 100% mean here?", answer: "One picture pixel takes one page pixel. On a screen with display scaling, the page pixel itself covers more than one dot of the screen." },
		{ question: "Can I save the rotated picture?", answer: "No, this page is for looking only. Use the image rotate tool on this site to save a turned copy." },
		{ question: "Why does my GIF not move?", answer: "The viewer decodes one still picture so that you can zoom into it. An animated GIF therefore stops at its first frame." },
	],
	seoDescription: "View images in the browser with zoom, pan, rotate and full screen. Opens HEIC, TIFF, JPEG XL and QOI as well as JPG and PNG. Animations show as stills.",
};
