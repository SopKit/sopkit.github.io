import type { ManualToolContent } from "../../tool-manual-content";

// Radius, file sizes and types come from runs with a 1200 x 900 px JPEG of 131 KB.
export const content: ManualToolContent = {
	whatItIs: `Round the corners of an image and download it with the corners transparent. The starting radius is 10% of the shorter side, which looks like the corner of an app window or a photo card, and works for pictures of any size.

On a photo of 1200 × 900, 10% is a radius of 90 pixels. The photo keeps its 1200 × 900; only the four tips are cut.

## Percent or pixels

Percent keeps a set of different pictures looking related. Pixels are for a design that names a number, such as a 24 pixel radius. Remember that the number counts in the pixels of the file: a picture made for sharp phone screens at twice its display size needs 48 to look like 24.

At 50% the short sides become half circles. A wide picture turns into a pill and a square one into a full circle.

## Why your JPG comes back as a PNG

JPEG files cannot store transparency. With Corners on Transparent, a JPG is therefore saved as PNG, and PNG is a heavy format for photos: the 131 KB test photo grew to 972 KB. There are two ways around it.

- Set Save as to WebP. It stores transparency and compresses photos well, and current browsers show it.
- Set Corners to Solid color and pick the color of the page or slide the picture will sit on. The file stays a JPG; the same test came to 116 KB, saved at 92%. If the background ever changes, the corners will show.

## If the picture is for a website

You may not need a new file. The CSS property border-radius rounds the corners when the page is drawn, and you can change it any time without touching the image. Cut the file itself for places where you have no control over the styling: slides, documents, emails, marketplaces, stickers and printed cards.

Look at the corners of your picture before you cut them. Logos, dates and page numbers often sit there.`,
	features: [
		"Radius in percent of the shorter side or in pixels",
		"Transparent corners as PNG or WebP",
		"Solid corner color for JPG files and slides",
		"Any radius up to a pill or a circle",
		"Rounds a batch of pictures with one setting",
	],
	howToUse: {
		name: "How to round the corners of a picture",
		steps: [
			{ name: "Add the picture", text: "Drop one or several files on the page." },
			{ name: "Set the radius", text: "Enter Corner radius and choose percent or pixels under Radius is in." },
			{ name: "Choose the corners", text: "Leave Corners on Transparent, or take Solid color and pick a Corner color." },
			{ name: "Finish", text: "Press Round the corners, check the preview on the checkered background and download." },
		],
	},
	faqs: [
		{ question: "Why do I see black or white corners after uploading?", answer: "The site turned your file into a JPG, which has no transparency. Save it with a solid color that matches the page instead." },
		{ question: "Can I round only the top corners?", answer: "No, all four get the same radius. For a card with a flat bottom, make the picture taller than needed and crop the lower corners off afterwards." },
		{ question: "How do I turn a photo into a circle?", answer: "Start with a square photo and set 50%. If you want to choose the part that shows, Circular Image Crop lets you drag the photo inside the ring." },
		{ question: "What radius do app icons use?", answer: "App stores round the icon for you and ask for a plain square, so upload it without rounded corners." },
		{ question: "Are the edges smooth?", answer: "Yes. Pixels on the curve are partly transparent, so there are no steps." },
	],
	seoDescription: "Round the corners of a picture by percent or pixels. Transparent PNG or WebP, or a solid corner color that keeps a JPG small. Works on batches.",
};
