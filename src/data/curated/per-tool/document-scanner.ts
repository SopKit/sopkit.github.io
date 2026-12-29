import type { ManualToolContent } from "../../tool-manual-content";

// Checked with five photos of a page (skewed, 12-megapixel, pale desk, turned
// about 30 degrees, and one running out of the frame) whose corners were known.
export const content: ManualToolContent = {
	whatItIs: `This online document scanner turns photos of paper into a straight, cropped PDF, JPG or PNG. Photograph the page, add the picture, and the tool finds the four corners of the sheet and pulls it flat, so a page shot at an angle comes out as an upright rectangle.

## What happens to each photo

- The tool looks for the outline of the sheet: four long, straight changes in brightness that meet at corners.
- You see the photo with a blue outline and four round handles. If a corner is off, drag it. With a keyboard, tab to a handle and use the arrow keys, holding Shift for bigger steps.
- Everything outside the outline is cut away and the page inside is stretched back into a rectangle.
- The Scan panel shows the finished page, and redraws it after each change.

We tried it on photos of a printed page where we knew the true corners: one skewed on a dark table, one large 3000 × 4000 photo, one on a pale desk and one turned by about 30 degrees. In all four the corners were found within about 1.5% of the photo's width or height, close enough that no text was lost.

## When it cannot find the page

A fifth photo had one side of the sheet running out of the frame. There are not four edges to find in such a picture, so the tool says so, selects the whole photo and lets you place the corners. The same can happen with a white page on a white table, or where a cable or another sheet crosses the edge.

Two habits prevent most of this: put the page on a surface that is clearly darker or lighter than the paper, and leave a finger's width of that surface visible all round.

## Color, grayscale or black and white

Color keeps the paper as the camera saw it, shadows included. Black and white compares every dot with the brightness around it, not with one fixed level, so a soft shadow turns white while the letters stay black. That is the setting for text, receipts and forms. A shadow with a sharp edge can leave a dark band along that edge, so turn the page or the lamp until the shadow is gone or blurred. It wipes out photos and pale pencil marks, so use Grayscale for those.

## Choose the paper shape for angled photos

When a sheet is photographed from one end, the far side looks shorter, and no measurement of the corners alone gives back the true length. With Paper shape on Automatic, the page turned by 30 degrees came out nearly square. Set to A4 or US Letter, the tool uses the real proportions, and the PDF page is exactly 210 × 297 mm or 8.5 × 11 inches. If your sheet is one of the two, pick it every time.

## How sharp the scan is

The tool works from up to 3200 pixels along the long side of the photo. If an A4 sheet fills the whole length of such a photo, that is about 270 dots per inch, enough to read and print. Step closer to raise it; the page's share of the photo matters more than the number of megapixels.

## The words stay a picture

The PDF contains pictures of the pages. You cannot search or select the words in it until you run it through an OCR tool. Curled pages and the fold of an open book stay curved, because the correction only knows flat sheets.`,
	features: [
		"Finds the four edges of a sheet and straightens a page photographed at an angle",
		"Corner handles you can drag, or move with the arrow keys, when detection is off or fails",
		"Black and white mode that removes shadows by comparing each dot with its surroundings",
		"A4 and US Letter output with true proportions and exact PDF page size",
		"Up to 25 pages in one PDF, with buttons to reorder, turn or remove each page",
		"Saves as one PDF, or as JPG or PNG pictures in a ZIP",
		"Reads HEIC photos from iPhones as well as JPG, PNG and WebP",
	],
	howToUse: {
		name: "How to scan a document from a photo",
		steps: [
			{ name: "Add the photos", text: "Use Choose photos of your pages. A phone also offers its camera there. Add more pages the same way, up to 25." },
			{ name: "Check the corners", text: "Open each page in the Page order list. Drag any corner that is off, and press Turn left or Turn right if the text is sideways." },
			{ name: "Choose Look and Paper shape", text: "Pick Black and white for text with shadows. Pick A4 or US Letter if the sheet is that size." },
			{ name: "Put the pages in order", text: "Use the arrow buttons under Page order, and the bin to drop a page." },
			{ name: "Save", text: "Leave Save as on One PDF, or choose JPG or PNG pictures, then press the Save button." },
		],
	},
	faqs: [
		{ question: "How do I scan a document with my phone without an app?", answer: "Open this page in the phone's browser, tap Choose photos of your pages and take the picture. The page is straightened in the browser and you save the PDF from there." },
		{ question: "Can I scan several pages into one PDF?", answer: "Yes, up to 25. Add all the photos, arrange them under Page order and save with One PDF selected." },
		{ question: "Why does my scan look squashed?", answer: "The photo was taken at an angle and Paper shape is on Automatic. Choose A4 or US Letter and the proportions are corrected." },
		{ question: "Is the text in the scanned PDF searchable?", answer: "No, each page is a picture. Run the PDF through an OCR tool afterwards to add a text layer." },
		{ question: "How do I remove shadows from a photo of a document?", answer: "Set Look to Black and white. It judges each part of the page against its own surroundings, so soft shadows disappear. A hard shadow edge can still leave a mark." },
		{ question: "Are my documents uploaded?", answer: "No. The photos are read, straightened and turned into a PDF by code running in your browser, and the file is saved straight to your device." },
	],
	seoDescription: "Turn photos of paper into a straight PDF, JPG or PNG scan. Finds the page edges, removes shadows, and lets you drag corners. Up to 25 pages.",
};
