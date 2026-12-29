import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Add page numbers to a PDF in the corner you like, with the wording you like: just 7, Page 7 or Page 7 of 24. Drop in the file, adjust the settings and press Add page numbers. A preview shows the finished pages, so you can check that the number does not run into a footer before you download.

## Skipping the cover

Most reports should not start counting on the title page. Type 2- in Pages to number and leave First number at 1. On a 9-page PDF this gave numbers from "Page 1 of 8" on the second page to "Page 8 of 8" on the last, and the cover stayed clean. {total} is always the last number used, so the two halves of the text agree.

Other cases work the same way:

- A thesis with a foreword on pages 2 to 5: number 2-5 in the style i, ii, iii first. Then open the new file and number 6- in the style 1, 2, 3.
- Chapter two of a longer work, which has to start on page 41: set First number to 41 and use {page} without {total}.
- A file with an inserted plan that needs no number: write the pages around it, such as 1-6, 8-20.

## What you can set

- Text: anything around {page}, for example "Appendix B, {page}". Suggestions appear when you empty the box.
- Number style: 1, 2, 3 or i, ii, iii or I, II, III, and letters.
- Position: left, center or right, at the top or bottom.
- Distance from the edge: 24 points is 8.5 mm. Printers leave a narrow strip at the paper edge blank, so do not go much below that.
- Text size and color.

## Mixed and turned pages

Every page is measured by itself, so A4, Letter and landscape pages in one file each get the number in the right place. Scans are often stored sideways with a note telling the viewer to turn them. A tool that ignores that note prints the number along the side of the page. This one follows it, and it also respects a cropped page area.

## Before you start

The number is added over the page as real text; nothing is moved to make room. If the document already has page numbers, you will see both, so pick another corner or remove the old ones in the program that made the file. It also does not change the page labels that a PDF reader shows in its page box; there is a separate PDF Page Labels tool for those.

For numbering that runs through several files, such as ACME-000001, use the Bates numbering tool.`,
	features: [
		"Skips a cover or any other pages with a page list such as 2- or 1-6, 8-20",
		"Own text around the number, with an optional total",
		"Arabic and Roman numerals or letters, starting at any number",
		"Six positions, adjustable distance from the edge, size and color",
		"Preview of every finished page before you download",
		"Correct corner and upright text on landscape, turned and cropped pages",
	],
	howToUse: {
		name: "How to add page numbers to a PDF",
		steps: [
			{ name: "Open the PDF", text: "Drop it on the PDF file area. The number of pages appears beside the name." },
			{ name: "Decide what is numbered", text: "Fill in Pages to number and First number. Leave Pages to number empty for the whole document." },
			{ name: "Set text and place", text: "Edit Text, pick a Number style and a Position, and change the size or color if you like." },
			{ name: "Create and check", text: "Press Add page numbers, use the arrows under the preview to look at a few pages, then press Download PDF." },
		],
	},
	faqs: [
		{ question: "How do I start page numbers on the second page?", answer: "Type 2- in Pages to number and keep First number at 1. The cover stays without a number and the second page becomes page 1." },
		{ question: "Can I use Roman numerals for the introduction?", answer: "Yes. Number the introduction with the style i, ii, iii, download the file, open it again and number the remaining pages with 1, 2, 3." },
		{ question: "Can I remove or replace existing page numbers?", answer: "No. Old numbers are part of the page. Take them out in the original document, or cover them in a PDF editor first." },
		{ question: "Which font is used?", answer: "Helvetica, which every PDF reader has. It covers Latin letters and digits, so text in Hindi or Arabic around the number is refused with a message." },
		{ question: "Will the text in my PDF stay searchable?", answer: "Yes. The pages are not redrawn; one short line of text is added to each of them." },
		{ question: "Why can't my PDF be opened?", answer: "If it has a password or editing restrictions, remove them with the PDF Unlocker first. If it is damaged, the message says so and points to PDF Repair." },
	],
	seoDescription: "Add page numbers to a PDF: skip the cover, start at any number, use Page 1 of 10 or Roman numerals, pick the corner and preview the pages.",
};
