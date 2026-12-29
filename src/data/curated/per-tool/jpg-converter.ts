import type { ManualToolContent } from "../../tool-manual-content";

// Checked with one mixed batch: HEIC, JFIF, WebP, PNG, SVG and BMP. The copied JFIF
// had the same checksum as the original.
export const content: ManualToolContent = {
	whatItIs: `Turn almost any picture into a JPG: PNG, WebP, HEIC from an iPhone, AVIF, TIFF, SVG, GIF, BMP, ICO and .jfif files can all go into the same box together. Files that are JPG already are not compressed again. They only get the right ending.

This page is for the moment when a form says "JPG only" and your folder holds a bit of everything.

## One batch, six formats

This is what a mixed drop gave at quality 90:

- iPhone photo, HEIC, 813.8 KB: 1.24 MB
- photo.jfif, 1.56 MB: 1.56 MB, copied byte for byte
- photo.webp, 702.7 KB: 1.28 MB
- Screenshot, PNG, 139.5 KB: 118.5 KB
- Icon, SVG, 24 × 24: 1.1 KB, still 24 × 24
- Bitmap, BMP, 176.6 KB: 2.3 KB

The JFIF and the WebP were both called "photo", so the second one was saved as photo (2).jpg. Photos in newer formats grow, because JPG is less efficient. At quality 60, with the JFIF compressed as well, the six files came to 1.70 MB instead of 4.20 MB.

## JFIF, JPEG, JPE

These are JPG files under another name. Some Windows computers save pictures from the browser as .jfif, and many upload forms then reject them. The data inside is fine. With "Leave JPG files as they are" switched on, you get the identical file with a .jpg ending, so there is no loss at all.

Switch it off when you want to shrink JPGs. They are then compressed at the quality on the slider. Going lower than the original is the only case where that makes sense: a JPG saved at 90 from one saved at 70 is larger and not better.

## Things a JPG cannot hold

- Transparency. Clear areas are painted in the color you set, white at first.
- Animation. A GIF or an animated WebP gives its first frame.
- Several pages. A TIFF with three pages becomes three JPGs with the page number in the name.

A small SVG icon stays small unless you set a width under Size. It is drawn at that width, not blown up.

## Camera data

The new files carry none by default, so a photo you post does not reveal where it was taken. A JPG that is only copied is different: it keeps everything it had, location included. If that matters, use the metadata remover on this site or switch the copying off.`,
	features: [
		"Reads PNG, WebP, HEIC, AVIF, TIFF, SVG, GIF, BMP, ICO, JPEG XL and QOI",
		"Renames .jfif, .jpe and .jpeg to .jpg without touching the picture",
		"Mixes formats in one batch",
		"Optional copy of the date, camera and place",
		"Shrinks existing JPGs when you ask for it",
		"Gives each page of a TIFF its own JPG",
	],
	howToUse: {
		name: "How to convert pictures to JPG",
		steps: [
			{ name: "Collect the files", text: "Drop everything on Choose pictures to turn into JPG. The formats do not have to match." },
			{ name: "Decide about existing JPGs", text: "Leave JPG files as they are is on. Turn it off if you also want those files made smaller." },
			{ name: "Set quality and size", text: "Both apply to the whole list, and every row is converted again when you change them." },
			{ name: "Download", text: "The ZIP button saves everything as jpg-pictures.zip." },
		],
	},
	faqs: [
		{ question: "How do I convert JFIF to JPG?", answer: "Drop the .jfif file here and download the result. It is the same file with a .jpg ending, so the quality does not change." },
		{ question: "Can I choose .jpeg as the ending?", answer: "No, files are saved as .jpg. You can rename one to .jpeg yourself, as both endings mean the same format." },
		{ question: "Can it convert a PDF to JPG?", answer: "No, PDF is a document format. The PDF to JPG converter on this site turns each page into a picture." },
		{ question: "Does it open camera RAW files such as CR2 or NEF?", answer: "No. Export those as JPG or TIFF from the program that came with your camera." },
		{ question: "Why was one of my files not converted?", answer: "The reason is written next to its name, for example that the file is empty, cut off or not a picture. The other files are finished regardless." },
	],
	seoDescription: "Turn PNG, WebP, HEIC, AVIF, TIFF, SVG, GIF and BMP into JPG in one mixed batch. JFIF and JPEG files are renamed to .jpg without being compressed again.",
};
