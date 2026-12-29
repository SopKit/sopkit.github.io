import type { ManualToolContent } from "../../tool-manual-content";

// Page counts and sizes below were produced by the tool; the paper size was
// read back from the saved files.
export const content: ManualToolContent = {
	whatItIs: `Make a contact sheet: one page with many small pictures in a grid, each with its file name underneath. Add the photos, choose A4, US Letter or a screen-sized sheet, and save the result as JPG or PNG.

The name comes from film. Strips of negatives were laid directly on photographic paper to get a page of tiny prints to choose from. The purpose has not changed: a client writes back "4, 11 and 23" instead of sending screenshots, and an archive box gets a page that shows what is on the disk.

## Paper sheets

With Sheet set to A4 portrait, 32 pictures at 4 columns came out as two pages with 20 on the first and 12 on the second. Each page is 2480 × 3508 pixels and carries 300 DPI in the file, so it prints at 21 × 29.7 cm. There is a margin of 1 cm all round.

Columns decides how many fit on a page. On A4 portrait, with names and the standard gap:

- 3 columns: 9 pictures
- 4 columns: 20 pictures
- 5 columns: 30 pictures
- 6 columns: 42 pictures

The jump from 3 to 4 is large because every picture gets a square box, and the fourth row at 3 columns just misses the bottom of the page. A4 landscape or a smaller gap can change that.

## Screen sheets

Fit to the pictures makes a sheet for email or chat. It is only as large as it has to be: 8 pictures at 4 columns, with boxes of 280 pixels, gave 1200 × 676. All pictures go on one sheet in this mode, so with several hundred use fewer pixels per box or switch to paper.

## How the pictures are placed

A picture is never cropped or stretched. Wide and tall photos are both fitted inside the same square and centered. That leaves empty space around them, and it lets you judge the framing, which a cropped thumbnail hides.

The order is the order in which the files were added. If you select a whole folder at once, your system usually passes them sorted by name.

File names that are too long are shortened in the middle and not at the end, because the end is where cameras put the number.

## Good to know

- Black or dark gray as Background suits photos with bright skies. The captions switch to a light color by themselves.
- Choose PNG when the sheet contains screenshots or line art, and JPG for photos.
- For a PDF, save the pages and put them through an image to PDF tool.
- Pictures are opened one after another and not all together, which keeps memory use low on a phone.`,
	features: [
		"Arranges photos in a grid with 1 to 20 columns, without cropping any of them",
		"A4 and US Letter sheets, upright or sideways, at 300 DPI",
		"Starts a new page when one is full",
		"File names under the pictures, shortened in the middle so numbers stay readable",
		"Optional heading, any background color and an adjustable gap",
		"Screen sheets that are only as large as the pictures need",
	],
	howToUse: {
		name: "How to make a contact sheet",
		steps: [
			{ name: "Add the photos", text: "Drop them all on the upload area. Remove a stray one with the cross beside its name." },
			{ name: "Choose the sheet", text: "Under Sheet, pick a paper size for printing or Fit to the pictures for sending." },
			{ name: "Set the grid", text: "Enter Columns and Gap in px. For screen sheets, Picture box in px sets how large each picture is." },
			{ name: "Label it", text: "Type a Heading if you like, and leave Show file names on so that people can name their choices." },
			{ name: "Make and save", text: "Press Make contact sheet. Several pages appear as separate files, which you can also save as a ZIP." },
		],
	},
	faqs: [
		{ question: "How many photos fit on one contact sheet?", answer: "On A4 portrait, 20 with 4 columns or 42 with 6 columns, with file names shown. Screen sheets have no page limit." },
		{ question: "What is a contact sheet used for?", answer: "For choosing from a shoot, for proofs to a client and as a printed index of an archive. Everyone sees the same small pictures with the same names." },
		{ question: "Can I print it at the right size?", answer: "Yes. The paper sheets store 300 DPI, so print them at 100% or Actual size." },
		{ question: "Can I change the order of the pictures?", answer: "They appear in the order you add them. To change it, clear the files and add them again in the order you want." },
		{ question: "Can I hide the file names?", answer: "Switch off Show file names. The pictures move closer together and more rows fit on a page." },
		{ question: "Does it work with RAW files?", answer: "No. Export JPGs from your RAW program first; small ones are enough for a contact sheet." },
	],
	seoDescription: "Put many photos on one page with file names underneath. A4 or US Letter at 300 DPI with automatic page breaks, or a compact sheet for screens.",
};
