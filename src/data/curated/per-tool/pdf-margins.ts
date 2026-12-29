import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Adding a margin makes the page itself larger and leaves the text at its size. You get white space for punch holes, a glued spine, or handwritten notes beside the lines.

## Binding a document printed on both sides

The inner edge is on the left of page 1 and on the right of page 2. Type the binding space under Left and switch on Swap left and right on even pages. We did this with a four-page A4 report and 15 millimetres. All pages became 43 points wider. On pages 1 and 3 the text moved to the right by that amount, and on pages 2 and 4 it stayed where it was while the space appeared on the right.

## Room for notes

To annotate slides or a draft by hand, add 60 to 80 millimetres on the right only. The page becomes wider than A4, so let the print window shrink it, or resize it to A3 and print it large.

## The sides you see

Left means left on the screen. That sounds obvious, but scanners often store a page sideways with a note to turn it, and a simple tool then adds the space at the top. We tried pages stored at 90, 180 and 270 degrees, and the space was on the correct side each time.

Cropped pages are handled as well. What an earlier crop had hidden stays hidden, instead of showing up again in the new margin.

## What to expect in print

A page of 210 by 297 millimetres with 15 more on one side is 225 millimetres wide. It no longer fits A4 paper at actual size. The printer driver will reduce it by about 7 percent, or cut the edge if scaling is off. If the paper size has to stay A4, use the page resizer with a margin instead: it shrinks the content and keeps the sheet.`,
	features: [
		"Separate space for left, right, top and bottom",
		"Millimetres, inches or points",
		"Mirrored margins for double-sided binding",
		"Text and pictures keep their exact size",
		"Correct sides on sideways and cropped pages",
		"All pages, or only the ones you list",
	],
	howToUse: {
		name: "How to add margins to a PDF",
		steps: [
			{ name: "Choose the file", text: "Drop your PDF into the box." },
			{ name: "Pick a unit", text: "Unit starts with Millimetres. Inches and Points are there too." },
			{ name: "Enter the space", text: "Fill in one or more of Left, Right, Top and Bottom. 0 leaves a side alone." },
			{ name: "For binding", text: "Tick the box that swaps left and right on even pages if you print on both sides." },
			{ name: "Finish", text: "Press Add margins and download the wider pages." },
		],
	},
	faqs: [
		{ question: "How much space does a binding need?", answer: "Punch holes need about 15 to 20 mm. Ask the copy shop for glued or spiral binding, since it depends on the machine." },
		{ question: "Can I make margins smaller?", answer: "Not with this tool. Crop the page to take white space away." },
		{ question: "Why did my page size change?", answer: "The space has to go somewhere. The content keeps its size, so the page grows by what you entered." },
		{ question: "Can I color the new margin?", answer: "No, it is empty paper. A page with a colored background will show a white strip." },
		{ question: "Do links and form fields still work?", answer: "Yes. Nothing on the page is moved or redrawn, only the edge of the page is set further out." },
	],
	seoDescription: "Add white space to PDF pages in mm, inches or points for binding or notes. Text keeps its size, and margins can be mirrored for double-sided printing.",
};
