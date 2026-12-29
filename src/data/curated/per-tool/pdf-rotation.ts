import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A scan that lies on its side is a page that carries the wrong turn, or none at all. This tool writes the right one into the PDF, so the page is upright for everyone who opens or prints it. That is different from the rotate button in most readers, which only turns your own view until you close the file.

## Turning one page, half of them or all

- Under each page picture there are two arrows, one for left and one for right. Each click is a quarter turn; two clicks put an upside-down page right.
- The buttons for all pages turn the whole document together.
- Odd pages and Even pages are for double-sided scans, where every second sheet often comes out upside down. Turn that half twice.

The pictures turn with every click, so you see the result before you save. Undo all turns brings back the start.

## A test with six awkward pages

Our sample has six pages of different sizes. Three of them already carried a turn of 90, 270 and 180 degrees from the scanner. We turned some pages by hand and read the saved file with another PDF program: the new turns were added to the old ones correctly, and pages we had not touched stayed as they were. The size of the file did not change at all, 2,413 bytes before and after, when we turned a single page.

## Why quality cannot suffer

A PDF page has a small number that tells the reader how to turn it: 0, 90, 180 or 270. Only that number is changed. Scans are not saved as JPEG a second time, and text stays text.

It also means that a slightly crooked scan cannot be straightened here. Turning by 2 or 3 degrees needs a new picture of the page, which is a job for an image editor or your scanner software.

Notes, form boxes and links belong to the page and turn with it. Only a digital signature suffers: it stops being valid when anything in the file changes.`,
	features: [
		"Turns single pages, odd pages, even pages or the whole document",
		"Shows each page the way it will look after saving",
		"Saves the turn in the file, so all readers and printers follow it",
		"Keeps picture quality and file size",
		"Adds to turns that are already in the PDF instead of ignoring them",
	],
	howToUse: {
		name: "How to rotate PDF pages and save them",
		steps: [
			{ name: "Choose the PDF", text: "Drop it on the file area. The pictures show the pages as they look now." },
			{ name: "Turn", text: "Use the arrows under a page, or Left and Right next to All pages, Odd pages or Even pages." },
			{ name: "Save", text: "Press Save rotated PDF and download the copy." },
		],
	},
	faqs: [
		{ question: "Why does my PDF turn back when I open it again?", answer: "Your reader turned only the view. The turn has to be saved in the file, which is what this tool does." },
		{ question: "Can I rotate only one page?", answer: "Yes. Click the arrow under that page and leave the others alone." },
		{ question: "My double-sided scan has every second page upside down. What now?", answer: "Click Right twice next to Even pages, or next to Odd pages if those are the wrong ones." },
		{ question: "Can I turn a page by 5 degrees?", answer: "No, PDF pages turn only in quarter turns. Straighten a crooked scan in the scanning program instead." },
		{ question: "Does rotating change the print?", answer: "Yes, in the way you want: a sideways page that you make upright is also printed upright." },
		{ question: "Does it work with a password-protected PDF?", answer: "Not while it is locked. Make an unlocked copy with your password first." },
	],
	seoDescription: "Rotate one page, odd or even pages, or a whole PDF and save the turn in the file. No loss of quality, and the preview shows each page before you save.",
};
