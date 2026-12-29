import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A4 is 210 × 297 mm, or 8.27 × 11.69 in, and at 300 DPI it is 2480 × 3508 pixels. Choose any A, B, US or Japanese size here to get its measurements in millimeters, centimeters, inches, points and pixels, and the percentage a copier needs to print it on another size.

## A4 in pixels

Paper has no pixels until you choose a density. The sum is inches times DPI:

- 72 DPI: 595 × 842, the page size PDF software reports, because a PDF point is 1/72 inch.
- 96 DPI: 794 × 1123, one CSS pixel per dot.
- 150 DPI: 1240 × 1754.
- 300 DPI: 2480 × 3508.

These are rounded to whole pixels. The exact width at 300 DPI is 2480.3, so a canvas of 2480 is 0.03 mm narrow, which nobody can see.

If your design runs to the edge of the paper, printers usually want 3 mm of extra picture on every side, called bleed. The canvas for A4 is then 216 × 303 mm, or 2551 × 3579 pixels at 300 DPI. The sizes on this page do not include it.

## US Letter is not a rounded A4

Letter is 8.5 × 11 in, which is 215.9 × 279.4 mm. It is 6 mm wider than A4 and nearly 18 mm shorter. At 300 DPI it is 2550 × 3300 pixels. Packs that say 216 × 279 mm have rounded the inches, and starting from that rounding gives a canvas a few pixels off.

To fit an A4 page on Letter, scale it to 94%. Letter on A4 needs 97%. Printer menus call this Fit to page.

## Why A sizes scale without waste

Every A size has the shape 1 to 1.414. Cut A3 in half and you get two A4 sheets of the same shape. So A4 to A3 is 141%, A3 to A4 is 71%, and no margin is left. US sizes do not work that way: Letter enlarged to Tabloid stops at 129% and leaves a strip of 70 mm.

## Two different B5s

ISO B5 is 176 × 250 mm. The B5 of Japanese notebooks is 182 × 257 mm. Pick JIS B5 if the notebook or printer comes from Japan.

## Tolerance

Real sheets are allowed to differ from the nominal size, by 2 mm on the sides of an A4 page under ISO 216. Do not plan a border thinner than that.`,
	features: [
		"A0 to A10, B0 to B6, C4 to C6 envelopes, JIS B4 and B5, Letter, Legal, Tabloid and Half Letter",
		"Pixels for any density from 1 to 4,800 DPI, portrait or landscape",
		"US sizes held in inches, so Letter at 300 DPI is exactly 2550 × 3300",
		"Copier percentage from one size to another, with the blank strip that is left",
		"Points for PDF and layout programs",
		"Table of seven common sizes that follows the DPI you enter",
	],
	howToUse: {
		name: "How to get a paper size in pixels",
		steps: [
			{ name: "Choose the paper", text: "Pick it in the Paper list and switch between Portrait and Landscape." },
			{ name: "Enter the DPI", text: "300 suits documents and photos held in the hand. 150 is enough for a poster seen from a few steps away." },
			{ name: "Copy the size", text: "Copy pixels gives a line such as 2480 × 3508 px for your canvas settings." },
			{ name: "Scale to another sheet", text: "Under Enlarge or reduce, pick the paper you will print on and set that percentage on the copier." },
		],
	},
	faqs: [
		{ question: "What is A4 size in pixels?", answer: "2480 × 3508 at 300 DPI, 1240 × 1754 at 150 DPI and 794 × 1123 at 96 DPI." },
		{ question: "What percentage is A4 to A3?", answer: "141%. Going back from A3 to A4 is 71%." },
		{ question: "Is Letter bigger than A4?", answer: "It is wider and shorter. Letter is 215.9 × 279.4 mm and A4 is 210 × 297 mm, so A4 has slightly more area." },
		{ question: "What is A5 size in inches?", answer: "5.83 × 8.27 in, which is half an A4 sheet." },
		{ question: "Does saving at 300 DPI make a small photo sharper?", answer: "No. DPI only spreads the pixels you have over the paper. An 800 pixel wide photo across A4 prints at about 97 DPI whatever the file says." },
		{ question: "Is Tabloid the same as A3?", answer: "Close. Tabloid is 279.4 × 431.8 mm and A3 is 297 × 420 mm." },
	],
	seoDescription: "Get A4, A3, Letter, Legal and 23 more paper sizes in mm, inches and pixels at any DPI, plus the copier percentage from one size to another. No bleed.",
};
