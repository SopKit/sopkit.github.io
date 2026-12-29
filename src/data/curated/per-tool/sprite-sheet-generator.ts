import type { ManualToolContent } from "../../tool-manual-content";

// Each sprite was cut back out of the sheet at the listed position and matched its source file.
// JSON layout: https://docs.phaser.io/api-documentation/class/loader-loaderplugin and https://pixijs.download/release/docs/assets.Spritesheet.html
export const content: ManualToolContent = {
	whatItIs: `Combine many small images into one sprite sheet, and get the CSS and JSON that say where each one sits. A web page or a game then loads a single PNG instead of dozens of files.

## From four icons to one sheet

We added two icons of 32 × 32 pixels, one of 64 × 32 and one of 16 × 48. The result was one PNG of 262 × 48 pixels with four cells of 64 × 48. The cell takes the largest width and the largest height, and smaller images sit in the middle of theirs. The CSS for the first icon reads:

.sprite-icon-1 { width: 32px; height: 32px; background-position: -16px -8px; }

The class name comes from the file name, so "icon 1.png" becomes sprite-icon-1.

## Using it on a web page

Put sprites.png next to the stylesheet, add the rules from sprites.css, and write an empty element with the class, such as a span. For screen readers, give it a label or real text next to it, because a background picture has none.

A sheet saves requests, though with HTTP/2 the gain is smaller than it used to be. For simple icons in one color, SVG is often the better way. Sheets still pay off for pixel art, flags, emoji sets and animation steps.

## Using it in a game

The JSON file has the layout known as JSON hash, with a frame rectangle for each file name. Phaser loads it as an atlas, and PixiJS reads the same structure. For engines that cut the sheet by a fixed grid, use images of one size and set the space between them to 0.

## Space between the images

Enlarged or placed on half pixels, a sprite can pick up a line of color from its neighbor. Two pixels of space prevent that in most cases. Without any scaling 0 is fine.

## A plain grid

The images are laid out in a grid, row by row, in the order you added them. They are not rotated, trimmed or packed tightly, so one very large image wastes room in every cell. Sort out such files, or enter a size limit under Shrink images; with 0 every image keeps its own size, and nothing is ever enlarged.`,
	features: [
		"Puts many images on one transparent PNG in a tidy grid",
		"Writes ready CSS with one class per file",
		"Writes JSON in the hash layout that Phaser and PixiJS can load",
		"Keeps the original size of each image, or shrinks large ones to a limit",
		"Sets the number of columns and the space between images",
		"Centers small images in their cell",
	],
	howToUse: {
		name: "How to create a sprite sheet",
		steps: [
			{ name: "Add the images", text: "Select them all at once. Their names become the class names, so tidy them up first." },
			{ name: "Choose the grid", text: "Set Columns and Space between images (px). The number of rows follows." },
			{ name: "Press Make the sprite sheet", text: "Check the preview; the line below it gives the size of the sheet and of one cell." },
			{ name: "Download the three files", text: "You get sprites.png, sprites.css and sprites.json, one by one or as a ZIP." },
		],
	},
	faqs: [
		{ question: "What is a sprite sheet?", answer: "One picture that holds many small ones. The program shows only the part it needs, by position." },
		{ question: "Can I use it for a CSS animation?", answer: "Yes, if all frames have the same size. Use one row with no space, and move the background with steps() in a CSS animation." },
		{ question: "Which order do the images have?", answer: "The order of the file list, from left to right and then the next row. Number the names if the order matters." },
		{ question: "Can I make a sheet for high-density screens?", answer: "Make the sheet from images at double size and set background-size to half the sheet in your CSS. The positions have to be halved as well." },
		{ question: "Can I split a sheet into single images again?", answer: "Not here. An image splitter cuts a regular grid into tiles." },
	],
	seoDescription: "Combine images into one sprite sheet and get the CSS and JSON with every position. Grid layout, original sizes kept, JSON for Phaser and PixiJS.",
};
