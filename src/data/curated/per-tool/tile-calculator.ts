import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A 12 ft by 10 ft floor in 12 inch tiles with a 1/8 inch grout gap needs 130 tiles, including 10% extra. Enter your own room and tile, in feet and inches or in metres and centimetres. The page counts tiles by area, turns them into boxes, and also checks how many tiles a straight layout really touches.

## Two ways to count

By area, each tile covers itself plus one grout gap. In the example a tile and its gap measure 12 1/8 inches, so 120 square feet takes 117.5 tiles. Add 10% and round up: 130.

By layout, you start with a whole tile in one corner and work across. Twelve tiles reach along the 12 ft side and ten along the other, which is 120 tiles, 99 of them uncut.

On a large floor the first number is the safer one. In a small room the second can be higher, and that is where people run short. A bathroom floor of 2.1 m by 1.3 m with 60 cm tiles comes to 7.5 tiles by area, or 9 with the extra. On the floor it takes four across and three down: 12 tiles, only 6 of them whole. Whether 9 will do depends on using the offcut from one side on the other. When the layout needs more, the page says so under the result.

## How much extra to buy

There is no official figure. Tile shops and installers commonly suggest 10% for a straight layout, 15% or so for a diagonal one, and up to 20% for herringbone. Go up when tiles are large and the room is small or has many corners. Keep a few after the job, because the same tile from a later batch can differ in shade and size.

Type the number of tiles in a box and the result is rounded to full boxes. If a box says it covers 10.76 square feet and holds 11 tiles, use 11.

## Details that change the number

- Tile names are often rounded. A "12 by 12" may measure 11 3/4 inches, so measure one.
- A wider gap means fewer tiles, but not by much: going from 1/8 to 1/4 inch saves three in the example.
- For a kitchen island or a bath that is not tiled under, fill in Area to leave out. The straight layout is hidden then, because the page does not know where the gap is.
- An L-shaped room is two rectangles. Do them one at a time and add the tiles before you round to boxes.
- For walls, use the height in the second box and leave out windows.

Grout, adhesive, trim and levelling are not included.`,
	features: [
		"Counts by area with the grout gap included",
		"Shows the straight layout: columns, rows, total and uncut tiles",
		"Warns when a small room needs more tiles than the area suggests",
		"Rounds up to full boxes and prices them",
		"Any tile size and any percentage of extra",
		"Feet with inch tiles, or metres with centimetre tiles, converted when you switch",
	],
	howToUse: {
		name: "How to work out how many tiles you need",
		steps: [
			{ name: "Enter the floor or wall", text: "Pick the units and fill in Length and Width or height. Use Area to leave out for an island or window." },
			{ name: "Enter the tile", text: "Give Tile length, Tile width and Grout gap. Fractions such as 1/8 are fine." },
			{ name: "Choose the extra", text: "Leave Extra tiles (%) at 10 for a straight layout, or raise it for diagonal and patterned floors." },
			{ name: "Add the box", text: "Fill in Tiles per box, and Price per box if you want the cost." },
			{ name: "Compare the counts", text: "Check the straight layout line, and buy the higher number if offcuts will not fit." },
		],
	},
	faqs: [
		{ question: "How many 12x12 tiles do I need for 100 square feet?", answer: "100 without a gap, or 98 with a 1/8 inch gap. With 10% extra that is 108 to 110." },
		{ question: "How many 12x24 tiles cover 120 square feet?", answer: "60 on a 12 by 10 ft floor when laid lengthwise from one wall. With 10% extra by area, buy 65." },
		{ question: "How do I convert square feet to tiles?", answer: "Multiply the tile's length and width in inches, divide by 144, and divide the floor area by the result. A 6 by 24 inch tile is 1 square foot." },
		{ question: "Is 10% extra enough?", answer: "Usually, for square tiles in a plain rectangular room. Small rooms with big tiles, diagonal layouts and herringbone need more." },
		{ question: "Does grout spacing matter when counting tiles?", answer: "Slightly. A 1/8 inch gap around 12 inch tiles cuts the count by about 2%. With small mosaics on a sheet, count sheets instead." },
	],
	seoDescription: "Work out tiles and boxes for a floor or wall with the grout gap included. Checks the straight layout too, because small rooms need more than area says.",
};
