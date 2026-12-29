import type { ManualToolContent } from "../../tool-manual-content";

// Checked with a photo, a screenshot and a transparent drawing, lossy and lossless; the
// lossless files had the same pixels as the PNG. Format facts: developers.google.com/speed/webp/faq
export const content: ManualToolContent = {
	whatItIs: `Convert PNG to WebP and keep the transparent background, usually in a much smaller file. WebP can do what neither JPG nor PNG can do alone: compress like a photo format and still have see-through areas.

There are two ways to do it, and the Quality slider decides between them:

- 10 to 99 is lossy. The file is small and fine detail changes a little.
- 100 is lossless in Chrome and Edge. Every pixel is the same as in the PNG, and the row says "Saved as lossless WebP".

## Lossy or lossless for your picture

Three PNGs, converted both ways:

- Photo, 7.46 MB: 701.5 KB at quality 80, 5.52 MB lossless
- Screenshot of a web page, 139.5 KB: 46.7 KB at 80, 136.6 KB lossless
- Flat drawing with transparency, 4.1 KB: 4.0 KB at 80, 5.2 KB lossless

For photos saved as PNG, quality 80 is the clear answer, at less than a tenth of the size. Screenshots gain a lot too, but zoom in on the small text before you replace the original. Tiny drawings and icons gain nothing worth having, and lossless was even larger than the PNG here. Leave those alone.

If the file grew, the row tells you by how much.

## Colored text and thin lines

Lossy WebP keeps full detail for light and dark but only half the resolution for color. Black text stays crisp. Red or blue text on a white page can get a faint halo. For interface pictures and diagrams, try 90 or go lossless.

## Transparency

Soft shadows and smooth edges survive in both modes, so a cut-out product photo works on any page color. That makes WebP the usual replacement for large transparent PNGs, which cannot become JPG without getting a solid background.

## What to keep the PNG for

- Editing. Save your working copy as PNG and export WebP from it.
- Pictures with 16 bits per color. WebP has 8, so a scan or a render for further grading should stay as it is.
- Very long screenshots. WebP allows 16,383 pixels per side at most, and the tool refuses anything longer.
- Email and office documents, where support is still uneven.

## On your website

Change the address in your page from .png to .webp after you upload. Renaming the file without converting it saves nothing.`,
	features: [
		"Keeps transparency in both lossy and lossless files",
		"True lossless WebP at quality 100",
		"Says for each file how much it shrank or grew",
		"Resizes to a percentage or to a width you type",
		"Warns when a 16-bit PNG is reduced to 8 bits",
		"Converts a set of pictures with one setting and packs them in a ZIP",
	],
	howToUse: {
		name: "How to convert PNG to WebP",
		steps: [
			{ name: "Add PNG files", text: "Drag your PNGs onto Choose PNG files. They are converted at quality 80 at first." },
			{ name: "Try the slider", text: "Set 100 for exact pixels, or stay near 80 for the smallest file that still looks right." },
			{ name: "Compare the rows", text: "Each one shows the PNG size, the WebP size and the difference." },
			{ name: "Save", text: "Download the files that got smaller and keep the PNG for the others." },
		],
	},
	faqs: [
		{ question: "Does WebP support transparency?", answer: "Yes, with 256 levels, the same as PNG. It works in lossy files too, which JPG cannot offer." },
		{ question: "Is WebP better than PNG?", answer: "For showing pictures on a web page, mostly yes, because the files are smaller. For editing and archiving PNG is the safer choice." },
		{ question: "How do I make a lossless WebP?", answer: "Move Quality to 100 and look for the note in the row. In a browser that does not switch to lossless at 100, the note is missing." },
		{ question: "Why is my WebP larger than the PNG?", answer: "Small pictures with few colors are already stored very efficiently as PNG. There is little left to save." },
		{ question: "Can I use WebP for a favicon?", answer: "Better not. PNG, SVG or ICO are what browsers expect for that small picture." },
	],
	seoDescription: "Convert PNG to WebP with transparency kept. Quality 80 gives small files, 100 gives lossless WebP with identical pixels. See which files are worth it.",
};
