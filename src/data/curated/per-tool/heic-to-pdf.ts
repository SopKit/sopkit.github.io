import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `To turn HEIC photos into a PDF, choose them all at once, put them in order and press Create PDF. Each photo gets its own page, upright and uncropped, and the photos are read on your own device instead of being sent to a server.

HEIC is the format iPhones have used for photos since iOS 11. Many upload forms, printers and older Windows programs do not open it, while nearly all of them accept a PDF. You can mix in JPG and PNG files too, for example a screenshot or a scan that belongs to the same claim.

## Worked example

One photo from an iPhone 13 Pro Max measures 3024 × 4032 pixels and is a 2.2 MB HEIC file. With the settings as they first appear (A4, no margin, full size, 85% quality) it becomes a one-page PDF of 2.3 MB. The photo fills the full width of the sheet at 366 pixels per inch, and a white strip of 8.5 mm stays at the top and bottom, because the photo is a little shorter in shape than A4.

If a form refuses files over 1 MB, set Photo size to "Up to 2000 px". The same page is then 663 KB and still has 182 pixels per inch, enough to read a photographed receipt or letter. Lowering the quality to 60% as well brings it to 369 KB.

## Choosing the page

- A4 or US Letter: right for printing and for offices that ask for a normal document. Photos are scaled to fit and never cropped, so white bars are expected.
- Fit to photo: the page takes the shape of the photo, with no white bars. Best for viewing on a screen.
- Orientation, Auto: a wide photo gets a landscape page and a tall photo a portrait page, in the same PDF. Choose Portrait or Landscape when every page must be turned the same way.
- Margin: 5, 10 or 20 mm of white on every side. Many home printers cannot print to the very edge, so 5 mm or more avoids cut-off borders.

## Order, rotation and file names

Photos start in the order your device hands them over, which is not always the order you took them. Sort by name puts IMG_9 before IMG_10. You can also drag a photo by its handle or use the arrow buttons on each card, which work with a keyboard as well.

The camera's own rotation mark is applied for you. If a picture is still sideways, usually because the phone was pointing down at a table, press the rotate button on its card. Rotation is written into the page and does not lower the quality.

## One PDF or many

Under Save as, "One PDF with every photo" gives a single file called photos.pdf. "One PDF per photo (ZIP)" gives one file for each picture, named after the original, so IMG_2041.HEIC becomes IMG_2041.pdf.

## What happens to the picture

A PDF cannot hold HEIC data, so every photo is saved again as JPEG inside it. At 85% the difference is hard to see, but it is not a lossless copy. Keep the HEIC originals if you may want to edit them. iPhone photos store colours in a wide range called Display P3, and these are converted to standard colours so that skin and sky do not turn dull in other programs.

The place, date and camera model stored inside the photo are not copied into the PDF. Anything visible in the picture stays, of course, including street signs and faces.

## Limits and common mistakes

- A damaged or unsuitable file is left out and named with the reason, while the others go on. "The file is incomplete" usually means that a copy from a phone or cloud folder stopped halfway.
- The video half of a Live Photo (MOV) is not a photo and is refused.
- Photos above 120 megapixels are refused, since decoding one could crash the tab.
- Photos are read one after another to save memory, so a long list takes a while, above all on a phone. Keep the tab open and in front until the last one is done.
- The expected size is an estimate. In our checks with photos from several cameras it was within about 25% of the finished file.
- Text in a photographed page stays a picture. You cannot select or search it without a separate text recognition step.`,
	features: [
		"Takes many HEIC, HEIF, JPG and PNG files at once and puts one photo on each page",
		"Reorder by dragging, arrow buttons or Sort by name, and rotate any photo in quarter turns",
		"A4, US Letter or a page cut to the photo, with automatic orientation and margins up to 20 mm",
		"Photo size and JPEG quality settings with an expected file size before you create the PDF",
		"One combined PDF, or a separate PDF for each photo in a ZIP",
		"Leaves out damaged files by name with the reason and carries on with the rest",
		"Does not copy the location, date or camera details of a photo into the PDF",
	],
	howToUse: {
		name: "How to convert HEIC photos to one PDF",
		steps: [
			{ name: "Add the photos", text: "Press Choose HEIC photos or drop them here, and select as many as you like. Add more photos brings in further files later." },
			{ name: "Put them in order", text: "Drag a card by its handle, use its arrow buttons, or press Sort by name. Rotate or remove single photos on their cards." },
			{ name: "Set up the page", text: "Under PDF settings, choose Page size, Orientation, Margin and whether to save one PDF or one per photo." },
			{ name: "Check the size", text: "Look at Expected size. If it is too large for an email or a form, lower Photo size first and JPEG quality second." },
			{ name: "Create and download", text: "Press Create PDF, wait for the last photo, then press Download PDF or Download ZIP." },
		],
	},
	faqs: [
		{ question: "How do I convert HEIC to PDF on an iPhone?", answer: "Open this page in the browser on the phone, tap Choose HEIC photos, pick them from your photo library and tap Create PDF. The download goes to the Files app, from where you can mail or upload it." },
		{ question: "Can I combine several HEIC photos into one PDF?", answer: "Yes. Select them all together, arrange the cards in the order you want and keep Save as on One PDF with every photo. Each photo becomes one page." },
		{ question: "How do I get the PDF under a size limit such as 1 MB?", answer: "Set Photo size to Up to 2000 px, then lower JPEG quality until Expected size is below the limit. A 12-megapixel iPhone photo came to 663 KB at 2000 px and 85%, and to 369 KB at 60%." },
		{ question: "Does the PDF still contain where the photo was taken?", answer: "No. Location, date and camera data are not carried over from the photo file. Look at the picture itself, though, because signs, screens and addresses in it stay readable." },
		{ question: "Why are there white bars above and below my photo?", answer: "Phone photos have a 4:3 shape and A4 paper is longer. Choose Fit to photo to remove the bars; the page then has the shape of the photo instead of a standard paper size." },
		{ question: "Why was one of my files left out?", answer: "The message above the photos gives the reason next to the file name. The usual ones are an incomplete download, a video saved with the photos, or a file that is not HEIC, HEIF, JPG or PNG." },
		{ question: "Can I stop my iPhone from saving HEIC?", answer: "Yes. Open Settings, tap Camera, then Formats, and choose Most Compatible. New photos are then saved as JPEG, which takes more space, and photos you already have stay as they are." },
	],
	seoDescription: "Convert HEIC photos to PDF in your browser. Combine many iPhone pictures, set order, page size and margins, and see the expected file size first.",
};
