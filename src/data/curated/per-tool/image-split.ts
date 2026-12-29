import type { ManualToolContent } from "../../tool-manual-content";

// Tile sizes come from splitting a 1200 x 900 px photo as 3 x 3 and as 7 x 1.
export const content: ManualToolContent = {
	whatItIs: `Split an image into equal parts: choose how many columns and rows you want, and download every tile as its own file. The page starts with 3 × 3, which cuts a 1200 × 900 photo into nine tiles of 400 × 300.

Tiles are numbered by place. The file photo-row2-col1 is the left tile in the second row, so the order is clear even after the files have moved through email or a messenger.

## A grid for an Instagram profile

A profile shows posts in three columns with the newest first. To build one big picture out of posts, keep 3 columns and upload in reverse: start with the last tile of the bottom row and finish with row 1, column 1. Two things to do beforehand:

- Give the picture the right shape. The tiles have the shape of the whole picture divided by the grid, so for square tiles in a 3 × 3 grid you need a square picture, and for 3 × 2 one that is 3 wide and 2 high.
- Keep faces and words away from the cutting lines. The profile page leaves a thin gap between posts and may trim them.

Each later post that is not part of a full row of three shifts the picture out of line.

## Posters on ordinary paper

Cut a large picture into, say, 2 columns and 3 rows, print every tile on its own sheet at the same scale, and tape them together. The tiles do not overlap, so cut off the white edge your printer leaves before you put the sheets together.

## When the size does not divide evenly

A width of 1200 cannot be shared by 7 columns without a rest. The tool spreads the difference: the tiles came out 171, 172, 171, 172, 171, 172 and 171 pixels wide. No pixel is dropped or repeated, and putting the tiles back side by side gives the full picture.

For a sprite sheet or a contact sheet with gaps between the pictures, this even split will cut through the gaps. Trim the outer edge first, or crop the pictures one at a time.`,
	features: [
		"Up to 20 columns and 20 rows",
		"File names that state row and column",
		"Every pixel lands in exactly one tile, also with uneven sizes",
		"Tiles in the format of the original, or in one you choose",
		"All tiles together in one zip file",
	],
	howToUse: {
		name: "How to split a picture into parts",
		steps: [
			{ name: "Choose the picture", text: "Drop one image. Crop it beforehand if the tiles need a certain shape." },
			{ name: "Set the grid", text: "Enter Columns and Rows. For halves, use 2 and 1 or 1 and 2." },
			{ name: "Cut it", text: "Press Split picture. The tiles appear in reading order, from the top left." },
			{ name: "Download", text: "Save single tiles, or use Download All to get them as a zip." },
		],
	},
	faqs: [
		{ question: "How do I cut a picture in half?", answer: "Enter 2 columns and 1 row for a left and a right half, or 1 column and 2 rows for top and bottom." },
		{ question: "In which order do I post the tiles?", answer: "Backwards. Post the tile with the highest row and column first, and the top left one last." },
		{ question: "Can I make tiles of different sizes?", answer: "No, the parts are equal. Use the Image Cropper and type the position for each piece." },
		{ question: "Can I join the tiles again?", answer: "Yes, with the Image Combiner: first each row side by side, then the rows on top of each other." },
		{ question: "How do I split a long screenshot?", answer: "Use 1 column and as many rows as you need. Lines of text at the cuts may be sliced, so check the tiles before you send them." },
	],
	seoDescription: "Cut an image into a grid of up to 20 by 20 tiles. Files are named by row and column, no pixel is lost, and all tiles download as one zip.",
};
