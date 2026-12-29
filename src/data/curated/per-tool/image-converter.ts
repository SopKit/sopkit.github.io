import type { ManualToolContent } from "../../tool-manual-content";

// Checked with mixed batches into all four output formats, and with empty, cut-off and
// renamed files. The BMP output was opened with the Pillow library.
export const content: ManualToolContent = {
	whatItIs: `Convert pictures between formats in one place. The box takes JPG, PNG, WebP, HEIC, AVIF, TIFF, SVG, GIF, BMP, ICO, JPEG XL and QOI, and saves JPG, PNG, WebP or BMP. You can drop a mixed pile of files, and all of them come out in the format you choose.

Everything happens in the browser. The pictures are not uploaded, so there is no queue and no waiting for a download link.

## Which format to choose

- JPG for photos you send, print or attach to a form. Every device opens it. It has no transparency.
- PNG for logos, screenshots and drawings, and whenever the background must stay clear. Photos get very large.
- WebP for pictures on a website. It is small and can be transparent, but some older programs do not open it.
- BMP only if a machine or an old program asks for it.

## The same photo four ways

A photo of 2016 × 2688 pixels, 1.56 MB as JPG, shows how far apart the formats are:

- WebP at quality 80: 718.7 KB
- PNG: 9.92 MB
- BMP: 15.50 MB
- JPG: 1.56 MB, because an existing JPG is copied and not compressed again

Reduced to 50% and saved as WebP it was 229.4 KB, which is plenty for most web pages. The number of pixels often matters more than the format.

## Converting does not add quality

Going from a small format to a large one keeps what is there. A PNG made from a blurred JPG is a blurred PNG. Going the other way, from PNG to JPG or WebP, throws away some detail for good, so keep the original until you have checked the result.

## Fit into a box

Under "Set width or height" you can type one number or both. The picture is scaled to fit inside and is never stretched, so the photo above comes out 600 wide and 800 high in a box of 800 × 800.

## When a file is refused

The other files carry on, and the reason is shown beside the name. The usual ones are an empty file, a download that broke off, or something that is not a picture at all. The type is taken from the content and not from the name, so a PNG called photo.jpg converts normally.

Limits: 256 MB per file, 16,384 pixels per side and 120 megapixels per picture. Phones run out of memory sooner. Camera RAW files and Photoshop documents are not supported.`,
	features: [
		"Reads twelve picture formats and writes JPG, PNG, WebP and BMP",
		"Mixed batches: every file is converted to the same target",
		"Exact width or height without stretching",
		"Leaves files that are JPG already unchanged, unless you turn that off",
		"Converts again by itself when you change a setting",
		"Explains for each refused file what is wrong with it",
		"Writes a real 24-bit bitmap when you choose BMP",
	],
	howToUse: {
		name: "How to convert an image",
		steps: [
			{ name: "Add pictures", text: "Drop files on Choose pictures, click it to browse, or paste a screenshot." },
			{ name: "Choose the format", text: "Set Save as to JPG, PNG, WebP or BMP." },
			{ name: "Adjust size and quality", text: "Quality appears for JPG and WebP. Size applies to all formats." },
			{ name: "Download", text: "Save one result, or all of them together as a ZIP file." },
		],
	},
	faqs: [
		{ question: "Are my pictures uploaded?", answer: "No. They are read and converted by your own browser, and closing the page removes them from its memory." },
		{ question: "Which format gives the smallest file?", answer: "WebP, for nearly every photo. For a simple drawing with few colors PNG can be just as small." },
		{ question: "How many files can I convert at once?", answer: "As many as fit in memory. They are handled one after another, and the results stay there until you clear the list." },
		{ question: "Can I convert a picture to SVG?", answer: "No. SVG is made of shapes, and a photo has none. That needs a tracing program, and it only works well for simple graphics." },
		{ question: "Does it keep the date and location of a photo?", answer: "Not by default. For JPG output you can switch on Keep date, camera and place." },
		{ question: "What happens to an ICO with several sizes?", answer: "You get one picture from it. The ICO to PNG converter on this site shows all sizes and saves each one." },
	],
	seoDescription: "Convert JPG, PNG, WebP, HEIC, AVIF, TIFF, SVG and more to JPG, PNG, WebP or BMP. Drop mixed files, set size and quality, and save them as a ZIP.",
};
