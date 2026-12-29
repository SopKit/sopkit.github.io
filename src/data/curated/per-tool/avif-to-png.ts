import type { ManualToolContent } from "../../tool-manual-content";

// Checked with a transparent drawing, a photo and an animated AVIF; the photo's PNG had
// the same pixels as a separate AVIF decoder gives.
export const content: ManualToolContent = {
	whatItIs: `Convert AVIF to PNG to keep the transparent background or to edit the picture without losing more quality. Logos, product cut-outs and illustrations are the right material for it. A photo is usually better off as JPG.

The numbers show why. A transparent drawing of 800 × 600 pixels went from 5.4 KB to 25.9 KB, which nobody will mind. A photo of 2016 × 2688 pixels went from 566.8 KB to 9.08 MB, sixteen times as much, for the same picture.

## What stays the same

The PNG holds the pixels exactly as the browser decodes them. For the test photo they were identical to the output of a separate AVIF decoder. Transparency comes through in full, with its soft edges.

What it cannot do is repair the picture. AVIF smooths away fine texture when it is compressed hard, for instance in hair, grass or fabric. That texture is missing from the PNG too.

## More than 8 bits per color

AVIF can hold 10 or 12 bits per color. PNG could hold 16, but browsers write PNG with 8, so the extra steps are lost here. This only matters for HDR pictures and for heavy color work. To keep them, use a desktop program that can export a 16-bit PNG or TIFF.

## Using the PNG afterwards

- For a design program or a slide, place the PNG as it is. The background stays clear.
- For a website, do not upload the large PNG. Put the AVIF or a WebP online and keep the PNG for editing.
- If the PNG is too heavy to send, choose 50% under "Size". A quarter of the pixels is left, and most screens show no difference.

## If you see an error

AVIF is decoded by your browser, so an old one cannot open the files. Chrome 85, Firefox 93, Safari 16.1 and Edge 121 are the first versions that can. A download that stopped halfway also ends in an error, so compare its size with the original.

Animated AVIF files exist as well. Only the first frame is saved, and the row tells you.`,
	features: [
		"Keeps transparency, including soft edges and shadows",
		"Stores the decoded pixels without further loss",
		"Reduces the picture to a percentage or a fixed width in the same step",
		"Marks animated files, of which it takes the first frame",
		"Offers JPG in the same list for photos that would get too large",
		"Accepts many files and gives you one ZIP",
	],
	howToUse: {
		name: "How to convert AVIF to PNG",
		steps: [
			{ name: "Add AVIF files", text: "Drop them on Choose AVIF files, or click the box and select them." },
			{ name: "Check the preview", text: "Clear areas show a checkered pattern behind the picture, so you can see what is transparent." },
			{ name: "Save the PNG", text: "Press Download, or change Save as to JPG first if the picture is a photo." },
		],
	},
	faqs: [
		{ question: "Why is the PNG so much larger?", answer: "AVIF describes a picture roughly and in little space. PNG stores each pixel exactly. For photos the gap is ten times and more." },
		{ question: "Is the transparent background kept?", answer: "Yes, for every file that has one. If the AVIF has a white background, it is part of the picture and stays white." },
		{ question: "Can I get all frames of an animated AVIF?", answer: "Not here. You get one still picture from the start of the animation." },
		{ question: "Does the PNG contain the photo's location?", answer: "No. Camera data and location are left out of PNG files made here." },
		{ question: "Which programs open the PNG?", answer: "Practically all of them, from Paint and Word to phone galleries. That is the main reason to convert." },
	],
	seoDescription: "Convert AVIF to PNG with the transparent background kept and no further loss. Best for logos and cut-outs: a photo grew 16 times in the test.",
};
