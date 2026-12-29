import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Extract the pictures stored inside a PDF and save them at full size. Choose the file, press Extract images, and each picture is listed with its page and its size in pixels. This is not a screenshot: a photo that looks small on the page often has far more pixels than you see, and you get all of them.

## JPG or PNG

A photo that is stored in the PDF as a normal JPEG is copied out unchanged, byte for byte, as a .jpg file. Nothing is compressed a second time. Everything else is saved as PNG, which loses nothing either: logos with transparent areas, black-and-white scans and graphics without JPEG compression. CMYK photos made for printing are converted to normal screen colours, so their shades can shift a little.

## What came out of a sample report

A 4-page report with a logo on every page gave four files:

- Page 1: the logo, 300 × 200 px, PNG with a transparent background
- Page 1: a photo, 800 × 600 px, the original 28 KB JPEG
- Page 2: a CMYK photo, 400 × 300 px, converted to PNG
- Page 2: a line drawing, 640 × 480 px, PNG

The logo appears on all four pages but is saved only once, because the PDF holds a single copy of it.

## When you get less than you expected

- Charts, diagrams and many logos are drawn as lines and shapes. They are not pictures inside the file, so there is nothing to extract. Turn that page into an image with PDF to PNG at a high resolution, then crop it.
- Some programs cut a large photo into strips. You then get several narrow pictures that belong together.
- A picture that was cropped in the layout comes out uncropped, including parts that the page does not show. Remember that when you share a PDF with a cropped photo.
- A scanned PDF gives one picture per page, the whole sheet.
- A picture placed very large on the page may turn out to have few pixels. The tool cannot add detail that was never saved.

Tiny one-colour patterns, which some PDFs use to draw letters and icons, are skipped so that they do not bury the real pictures.

## Using the pictures

A picture in a document still belongs to its photographer or publisher. Being able to extract it does not give you the right to publish it.`,
	features: [
		"Copies ordinary JPEG photos out unchanged",
		"Saves other pictures as PNG without loss, with transparency",
		"Gives the page and the pixel size of every picture",
		"Saves a logo that is repeated on every page only once",
		"Works on all pages or on a page range",
		"Downloads one by one or all together as a ZIP",
	],
	howToUse: {
		name: "How to extract images from a PDF",
		steps: [
			{ name: "Choose the PDF", text: "Drop it on the PDF file area. If it needs a password to open, type it in Open password (optional)." },
			{ name: "Limit the pages", text: "Write pages such as 3-8 to skip the rest, or leave the box empty for all of them." },
			{ name: "Extract", text: "Press Extract images. Pictures found lists each file with its page and size, and previews follow below." },
			{ name: "Save", text: "Press Download on a picture, or Download All to get a ZIP file." },
		],
	},
	faqs: [
		{ question: "How do I get images out of a PDF without losing quality?", answer: "Extract them instead of taking a screenshot. JPEG photos are copied unchanged here and all others are saved as lossless PNG files." },
		{ question: "Why does it say there are no pictures when I can see a logo?", answer: "The logo is probably drawn with lines and shapes. Convert the page to PNG and crop the logo from it." },
		{ question: "Why is an extracted photo larger than the one on the page?", answer: "The page shows it scaled down. The file keeps the full number of pixels, unless the program that made the PDF reduced them." },
		{ question: "Can I extract images from a scanned PDF?", answer: "Yes, but each page is one picture. To get a photo that was printed on the scanned page, crop it from that picture." },
		{ question: "Are the pictures named after the original files?", answer: "No, a PDF does not keep those names. The new names contain the name of the PDF, the page and a running number." },
	],
	seoDescription: "Extract images from a PDF at full size. JPEG photos are copied out unchanged, others saved as PNG, with page and pixel size. Page range optional.",
};
