import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Photos of a receipt, a homework page or an ID card are easier to send as one PDF than as a handful of loose files. Add the pictures, put them in order, and each becomes a page.

## Which pictures work

JPG and PNG go into the PDF as they are, without being compressed again. WebP, HEIC from iPhones, AVIF, GIF, BMP and SVG are converted to high-quality JPG first, since a PDF cannot hold them. If a file is damaged, the tool names it, so you can take it out of the list and go on.

## Turned photos

A phone often saves a photo sideways and adds a note about which side is up. PDF readers do not know that note, and so many converters produce pages that lie on their side. Here the note is read and the page is upright. If the phone got it wrong, use the turn button under the picture.

The camera also writes the place and time into a JPG. That part is taken out of pictures that go in as they are, because a PDF is usually meant for other people.

## Page size

- A4 or US Letter: the picture is made as large as fits, and not stretched. Choose this for printing and for offices.
- Same shape as the picture: the page is exactly as large as the picture, without white borders. Good for reading on a screen.

Page direction can follow each picture, so a wide photo gets a wide page. A white edge of 5 to 20 mm helps with printers that cannot print up to the border.

## Six formats in one go

We put a turned photo, an upright one, a PNG with a transparent background, a square WebP, a JPG in print colors and a HEIC photo into one PDF. The result had six A4 pages: three upright and three sideways, all the right way up and in natural colors. The file was about 520 KB, and most of that was the HEIC photo.

Sort by name knows that photo-2 comes before photo-10, so a numbered series falls into place with one click.`,
	features: [
		"Puts JPG, PNG, WebP, HEIC, AVIF, GIF, BMP and SVG into one PDF",
		"Reads the camera turn, so phone photos are upright",
		"Does not recompress JPG and PNG pictures",
		"A4, US Letter, or pages in the shape of each picture",
		"Order by arrows or by name, with a turn button for each picture",
		"Takes the place and time out of camera photos",
	],
	howToUse: {
		name: "How to convert images to PDF",
		steps: [
			{ name: "Add pictures", text: "Drop them all at once, or paste a screenshot." },
			{ name: "Put them in order", text: "Use the arrows, or press Sort by name. Turn a picture if it lies on its side." },
			{ name: "Choose the page", text: "Set Page size, Page direction and White edge." },
			{ name: "Create the PDF", text: "Press Make PDF, check the preview, and download the file." },
		],
	},
	faqs: [
		{ question: "How do I combine several photos into one PDF?", answer: "Add them all to the list. Each picture gets its own page in one file." },
		{ question: "Can I put two pictures on one page?", answer: "Not here. Make the PDF first, and then use the tool that puts several pages on a sheet." },
		{ question: "Will my pictures lose quality?", answer: "JPG and PNG files do not. Other formats are saved once as high-quality JPG." },
		{ question: "Why is my PDF so large?", answer: "It holds the full photos. Run it through the compressor for a mail or an upload form." },
		{ question: "Does it work with iPhone photos?", answer: "Yes, HEIC files can be added directly. The small preview may show only a symbol, but the page has the photo." },
		{ question: "Is the text in my photo searchable?", answer: "No, it is still a picture. Run OCR on the finished PDF to make it searchable." },
	],
	seoDescription: "Turn JPG, PNG, WebP or HEIC pictures into one PDF. Phone photos come out upright. Choose the order, paper size and white edge. Nothing is uploaded.",
};
