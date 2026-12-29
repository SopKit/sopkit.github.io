import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Draw a page layout on a grid, or set up a row of cards that wraps by itself, and copy the CSS Grid code. The boxes you see are laid out by exactly the CSS in the code box, so what you paste is what you saw.

## Two jobs, two tabs

Page layout is for a fixed plan: a header over the full width, a sidebar, a main part, a footer. You drag over the empty cells to make an area, give it a name, and set each column and row to fr, px, %, auto, min-content or max-content.

Cards and columns is for a list of equal boxes: products, photos, articles. You choose the smallest width a card may have, and the browser works out how many fit.

## A worked example

Set 180px as the smallest card, a 16px gap and five cards. The code is one line that matters:

grid-template-columns: repeat(auto-fit, minmax(min(180px, 100%), 1fr));

In a box 800px wide this gave four columns of 188px, with the fifth card at the start of the second row, also 188px. In a box 390px wide it gave two columns of 187px. No media query was needed. The inner min(180px, 100%) is there for boxes narrower than 180px, where a plain minmax(180px, 1fr) would stick out at the side.

## auto-fit or auto-fill

The two differ only when there are too few cards for one row. With two cards in the same 800px box, auto-fit closed the empty columns and each card grew to 392px. auto-fill kept the four columns, so the cards stayed at 188px with free space after them. Take auto-fill for search results, where a single hit should not become a giant card.

## Why a column gets wider than it should

1fr really means minmax(auto, 1fr): the column will not go below the width of its longest word, and a wide table or a line of code pushes the whole page sideways. The option Stop long content from widening fr columns writes minmax(0, 1fr) instead, which holds the column at its share. Give the wide content its own overflow-x: auto.

## Names or line numbers

Areas placed by name are easy to read and easy to rearrange for phones: write another grid-template-areas inside a media query and leave the rest alone. They must be rectangles and may not overlap. If two of yours do, the tool changes to line numbers, which allow it, and tells you.

Moving an area changes only where it is drawn. The Tab key and screen readers still follow the order of the HTML, so keep the HTML in reading order.`,
	features: [
		"Areas drawn with the mouse, with two clicks or taps, or with the keyboard",
		"Columns and rows in fr, px, %, auto, min-content and max-content",
		"Placement by area name or by line number",
		"Card grids with auto-fit, auto-fill or a fixed number of columns",
		"Copies the CSS and the matching HTML, or saves both as a web page",
		"Starting points: page with sidebar, three columns, dashboard, photo mosaic, twelve columns",
	],
	howToUse: {
		name: "How to build a CSS grid layout",
		steps: [
			{ name: "Choose the tab", text: "Take Page layout for a page plan, or Cards and columns for a list of equal boxes." },
			{ name: "Start from an example", text: "Press one of the buttons above the settings, such as Page with sidebar or Cards that wrap." },
			{ name: "Draw the areas", text: "Under Your grid, drag from one corner of an area to the other. On a phone, tap the two corners. Escape cancels a half-drawn area." },
			{ name: "Set the sizes", text: "Change the Columns and Rows, Column gap and Row gap. Rename the areas in the list below." },
			{ name: "Copy", text: "Copy the CSS and the HTML, or press Download as a web page to open the result on its own." },
		],
	},
	faqs: [
		{ question: "Should I use Grid or Flexbox?", answer: "Grid when things must line up in columns and rows. Flexbox for one row or one column whose items keep their own size, such as a menu bar." },
		{ question: "What does fr mean?", answer: "A share of the space that is left after the fixed columns and the gaps. In 200px 1fr 2fr, the first column gets 200px and the other two split the rest one to two." },
		{ question: "Can I use the same area name twice?", answer: "Not for two separate boxes. One name must cover one rectangle, or the browser ignores the whole grid-template-areas line." },
		{ question: "How do I change the layout on a phone?", answer: "Put a second grid-template-columns and grid-template-areas inside @media (max-width: 600px). The tool writes one layout at a time, so draw the phone version as a second grid with the same names." },
		{ question: "Why does my last row have empty places?", answer: "The number of cards does not divide by the number of columns, and Grid keeps the columns in line. Flexbox can stretch the last ones, but then they are wider than the others." },
		{ question: "Does it work in older browsers?", answer: "Grid itself works in every browser of the last several years. The tool does not use subgrid or masonry, which are newer." },
	],
	seoDescription: "Draw grid areas with the mouse, set columns in fr, px or %, or make cards that wrap without media queries. Copy tested CSS Grid code and HTML.",
};
