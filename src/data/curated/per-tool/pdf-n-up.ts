import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `To print several PDF pages on one sheet, choose the file, set Pages per sheet to 2, 4, 6, 9 or 16 and press Create N-up PDF. You get a new PDF in which each sheet already holds the shrunken pages, left to right and top to bottom, so it prints the same on any printer.

Most print dialogs have a "pages per sheet" option too. Making the file yourself helps when a copy shop prints it, when a phone's print menu lacks the option, or when you want to see the layout before using paper.

## Portrait or landscape? It changes the size a lot

The pages are scaled to fit their cells, so the right orientation gives larger text. We measured the size of A4 portrait pages on an A4 sheet with the margin and gap the page starts with:

- 2 per sheet: 66% on Landscape, 47% on Portrait
- 4 per sheet: 32% on Landscape, 46% on Portrait
- 6 per sheet: 32% on Landscape, 31% on Portrait
- 9 per sheet: 21% on Landscape, 30% on Portrait
- 16 per sheet: 15% on Landscape, 22% on Portrait

So use Landscape for 2 and Portrait for 4, 9 and 16. At 66%, ordinary 12-point text prints at about 8 points, which most people read comfortably. At 46% it is about 5.5 points, which is hard to read for long. Six and more are for overviews and slides with large type.

## Slides are the other way round

Presentation slides are wide, so two of them stack well on a Portrait sheet: a 16:9 slide of 960 × 540 points comes out at 58% on A4, one above the other. Six slides on a Portrait sheet, two across and three down, is the usual lecture handout, though without lines for notes.

## Margin and gap

Both are in points; 72 points are one inch and 28 points are about 1 cm. The margin of 20 points (7 mm) suits most home printers, which cannot print to the edge. Set the margin to 0 if the original pages have wide borders of their own and you want the text as large as possible. The gap of 12 points leaves room to cut the pages apart.

Print the result at 100% or "Actual size". If the print dialog also fits the page to the paper, everything shrinks a second time.

## Good to know

- A five-page file at 2 per sheet makes three sheets, and the last one is half empty.
- Pages of different sizes or orientations can be mixed. Each is centred in its cell, turned pages stay upright, and cropped pages show only their visible part.
- Text stays sharp and can be searched, because pages are placed as they are and not turned into pictures.
- Links, comments and fillable form fields are not carried over. Run a filled form through Flatten PDF Form first so the answers become part of the page.
- For a folded booklet the pages need another order; the PDF Booklet Maker does that.`,
	features: [
		"Puts 2, 4, 6, 9 or 16 pages on each sheet",
		"A4, Letter, A3, A5 or Legal paper, portrait or landscape",
		"Grid follows the sheet: two pages stack on portrait and sit side by side on landscape",
		"Adjustable margin and gap in points",
		"Keeps text and drawings sharp instead of turning pages into pictures",
		"Handles mixed page sizes, turned pages and cropped pages",
	],
	howToUse: {
		name: "How to put several PDF pages on one sheet",
		steps: [
			{ name: "Choose the PDF", text: "All pages are used in order. Remove any you do not want first." },
			{ name: "Set Pages per sheet and Paper size", text: "Pick the paper that is really in the printer." },
			{ name: "Set Paper orientation", text: "Landscape for two upright pages; Portrait for four, nine or sixteen, and for two slides." },
			{ name: "Press Create N-up PDF", text: "Download the file, look at the first sheet, and print it at actual size." },
		],
	},
	faqs: [
		{ question: "What does N-up mean?", answer: "It is the printer's word for several pages on one sheet: 2-up is two pages, 4-up is four." },
		{ question: "How much paper does it save?", answer: "Two pages per sheet halves the sheets, four quarters them. Printing on both sides halves the number again." },
		{ question: "Can I change the order to go down the columns?", answer: "No. Pages run across each row first. To get another order, sort the pages with the Page Organizer before you make the sheets." },
		{ question: "Can it add borders around the pages?", answer: "Not at the moment. If the pages have white edges and you plan to cut them, widen the gap instead." },
		{ question: "Why is the text so small?", answer: "Check the orientation first; for four pages, Landscape makes them nearly a third smaller than Portrait. Then lower the margin, or use fewer pages per sheet or A3 paper." },
	],
	seoDescription: "Put 2, 4, 6, 9 or 16 PDF pages on each sheet before printing. Shows which paper orientation keeps text largest. Links and form fields are not kept.",
};
