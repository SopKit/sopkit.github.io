import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Photograph your certificates, add the pictures in order, and get one PDF that already fits the KB range of the form. The default range is 50 KB to 300 KB, which is what the current NEET, JEE Main, CUET and UPSC documents print for certificates.

An ordinary converter puts the photos in as they are. Three phone pictures then make a PDF of several megabytes, and you need a second tool to shrink it. Here the size is part of the conversion.

## Three pages into 300 KB

Our three test pictures showed closely printed mark sheets on slightly gray paper, 1.6 MB each.

- No limit: 1.75 MB for the PDF, at 200 DPI.
- 50 to 300 KB: 287 KB, but the pages went down to 75 DPI. Numbers were still readable, letters a little soft.
- One page alone in the same range: 290 KB at the full 200 DPI, sharp.
- Three pages up to 100 KB: refused, because the smallest readable version was 119 KB.

So if a form has a separate box for each certificate, use the boxes instead of one long file.

## How the page decides

It starts at 200 DPI and lowers the JPEG quality until the total fits. If quality would drop too far, it goes to 150 DPI, then 120, 96 and 75. Every page gets the same treatment. The result line shows where it ended, so you know what you are sending. From 96 DPI downward a warning asks you to check the small print.

If even the last step is too big, there is no download. You see the smallest size reached, and usually a page has to go.

## Tips for photographing paper

- Fill the frame with the sheet. Table around the paper costs kilobytes and shows nothing.
- Daylight from the side, no flash, no shadow of your hand.
- Flatten folds first. A crease makes a dark line across the text.
- Phones often save a page lying on its side. Press the turn button next to it, once for each quarter.

White paper compresses better than gray paper. A bright, even picture can therefore be sharper at the same KB.

## Page size and order

Each photo becomes one A4 page, upright or sideways to suit the picture, with a 5 mm white edge. US Letter and "Shape of the photo" are there as well. The arrows move a page up or down. For a certificate with two sides, put the front first.

## Names matter for UPSC

UPSC uploads fail when the file has the wrong name. Its table lists board_certificate for Class 10, caste_certificate, disability_certificate and name_change, among others. Type the name in the "Save as" box and the PDF is saved that way.

DigiLocker documents are a different case. They are already PDFs with a digital signature. Do not photograph the screen; upload the original PDF if it fits.`,
	features: [
		"Fits the whole PDF into a chosen KB range while converting",
		"Presets for 50-300, 100, 200, 500 and 1,000 KB, or your own",
		"Reaches a 50 KB minimum too, for a single light page",
		"JPG, PNG, WebP and HEIC, in any mix",
		"Move, turn and remove pages with labeled buttons",
		"Shows the DPI and quality the pages ended up with",
		"File name box for portals with fixed names",
	],
	howToUse: {
		name: "How to turn certificate photos into one PDF",
		steps: [
			{ name: "Add the pictures", text: "Select several at once or add them one after another. Each becomes a page." },
			{ name: "Put them in order", text: "Use the arrow buttons, and turn any page that lies on its side." },
			{ name: "Choose the file size", text: "Leave 50 to 300 KB for NTA and UPSC, or pick the limit printed next to the upload box." },
			{ name: "Name the file", text: "Fill in “Save as”, for example caste_certificate." },
			{ name: "Make the PDF", text: "Check size and picture detail in the result, then download." },
		],
	},
	faqs: [
		{ question: "How do I make a PDF under 200 KB from photos?", answer: "Choose “Up to 200 KB” before you press Make the PDF. One page stays sharp at that size; with two or more, look at the small print." },
		{ question: "How many pages fit in 300 KB?", answer: "It depends on the paper and the light. In our test three full pages of small print fitted, and more pages mean fewer details on each." },
		{ question: "Why do forms want at least 50 KB?", answer: "The bulletins do not explain it. Very small files are often unreadable scans. If a page comes out lighter, unused data is added to reach the minimum." },
		{ question: "Can I add an existing PDF?", answer: "No, only pictures. Use the PDF compressor for a file that is already a PDF." },
		{ question: "Will the text be searchable?", answer: "No. The pages are pictures. Exam forms do not ask for searchable text." },
	],
	seoDescription: "Turn certificate photos into one A4 PDF that already fits 50 to 300 KB, or 100 and 200 KB. Reorder and turn pages; JPG, PNG and HEIC work.",
};
