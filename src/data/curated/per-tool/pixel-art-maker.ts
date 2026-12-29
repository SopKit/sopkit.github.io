import type { ManualToolContent } from "../../tool-manual-content";

// Written from PixelArtMaker.tsx and pixel-grid.ts. Checked with mouse, touch and keyboard.
export const content: ManualToolContent = {
	whatItIs: `Draw small pictures one square at a time and save them as a crisp PNG. The canvas can be 8, 16, 24, 32 or more cells across, up to 64, and empty cells are saved as transparent, so a sprite drops straight into a game or a sticker.

Use the pencil, eraser, fill and colour picker with a mouse, a finger or the keyboard. With the canvas selected, the arrow keys move the marker and Space paints.

## Pick the smallest canvas that works

A bigger grid looks like more freedom and turns out to be more work, since doubling the side means four times as many squares.

- 8 by 8: arrows, hearts, tiny icons. 64 cells.
- 16 by 16: the classic size for a character or an item in an old console game. 256 cells.
- 32 by 32: room for a face with an expression, or a detailed tool. 1,024 cells.
- 64 by 64: portraits and scenes, and an evening of work. 4,096 cells.

## A first drawing: a mushroom on 16 by 16

Draw the outline of the cap in the darkest colour, about 12 cells wide and 6 high. Fill it with red. Add a few white spots of 2 by 2 cells, off centre. Put a cream stem of 6 by 5 cells underneath, with one darker column on its right. That column is the whole trick: a single band of shade tells the eye where the light comes from.

## Habits that make it look right

- Start with the silhouette. If the solid shape is not recognisable, details will not save it.
- Keep to four to eight colours. The palette has 16, and Any colour adds more when needed.
- For a shadow, move towards blue or purple as well as darker. For a highlight, move towards yellow.
- Look at it small. Squares that seem wrong when large often read well at real size.
- Avoid single cells that touch nothing. They look like dust.

## Saving at the right size

A 16 by 16 drawing saved at 1x is a 16-pixel file, which is what a game engine wants. Posted on social media, that would be a speck, or a blur if the site stretches it. Choose 16x or 32x for sharing: every cell becomes an even block of pixels and the edges stay sharp. Grid lines are only a help on screen and never appear in the file.

The drawing lives on the open page and is not stored, so reloading loses it. Save the PNG before you leave.`,
	features: [
		"Canvas from 8 by 8 to 64 by 64 cells",
		"Pencil, eraser, area fill and colour picker",
		"16 colours to start with, plus any colour you choose",
		"100 steps of undo and redo, also with Ctrl+Z and Ctrl+Y",
		"Drawing by mouse, touch or keyboard",
		"PNG from 1x to 32x with hard edges and a transparent background",
	],
	howToUse: { name: "Draw pixel art", steps: [
		{ name: "Choose the canvas size", text: "Start with 16 by 16 if you are not sure." },
		{ name: "Draw the outline", text: "Take the Pencil and a dark colour, then drag over the cells." },
		{ name: "Colour it in", text: "Use Fill for closed areas, and Undo if the colour runs out through a gap." },
		{ name: "Save the PNG", text: "Choose 1x for a game or a larger scale for sharing, then download." },
	] },
	faqs: [
		{ question: "Can I turn a photo into pixel art here?", answer: "No, this is for drawing by hand. The image pixelate tool turns a photo into blocks." },
		{ question: "Can I make an animated sprite?", answer: "Not in one go. Draw each frame, save it, and combine the PNG files in a GIF maker or your game engine." },
		{ question: "Why does my sprite look blurry in my game?", answer: "The engine smooths it when scaling. Set the texture filter to nearest or point, and turn off compression for that texture." },
		{ question: "Is the background white or transparent?", answer: "Transparent. If you want white, fill the background with white first." },
		{ question: "Will my drawing still be there tomorrow?", answer: "No. It is kept only while the page is open, so download it before you close the tab." },
	],
	seoDescription: "Draw sprites and icons on a grid from 8x8 to 64x64 with pencil, fill, undo and keyboard control. Saves a sharp transparent PNG at 1x to 32x.",
};
