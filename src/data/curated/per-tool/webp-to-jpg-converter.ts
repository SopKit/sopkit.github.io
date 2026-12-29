import type { ManualToolContent } from "../../tool-manual-content";

// Checked with a lossy WebP photo at five quality settings, a transparent drawing and an
// animated file. Format limits: developers.google.com/speed/webp/faq
export const content: ManualToolContent = {
	whatItIs: `Convert WebP to JPG so that the picture you saved from a website opens in any photo program, office document or upload form. Drop the file, and the JPG is ready to download a moment later.

## Which quality to set

A WebP photo has normally been compressed once already. A JPG made from it cannot be better than that, so a very high setting only makes the file larger. This is what one 702.7 KB photo of 2016 × 2688 pixels gave:

- Quality 75: 794.3 KB
- Quality 90: 1.28 MB
- Quality 95: 1.78 MB

All three look alike at normal size. JPG needs more room than WebP for the same picture, so some growth is the price of a file that opens everywhere. For email or a form with a limit, 75 is enough. Take 90 if you will crop or edit the photo later.

## Pictures with a transparent background

Product photos and logos are often transparent WebP files. JPG has no transparency, and here the gaps are filled with white unless you choose another color. If you want to keep them open, set "Save as" to PNG.

## Animations

An animated WebP becomes one still JPG, taken from the first frame. The row says so, because the file name does not tell you that it was animated.

## Avoid the detour next time

Sometimes you do not need a converter at all:

- Look for a download button on the page. Shops and photo sites often offer a JPG there, and it is usually larger than the preview you see.
- If the picture is small, you probably saved the preview. Open the picture in full size first and save that one. No converter can add the missing pixels.
- Check whether an update of your program reads WebP. Many do by now.

## Names and wrong endings

photo.webp becomes photo.jpg. When two files would end up with the same name, the second gets a number, so nothing is lost in the ZIP. A file that says .webp but contains something else is recognized by its content and converted all the same.`,
	features: [
		"Makes JPGs that open in old and new programs alike",
		"Quality from 10 to 100, starting at 90",
		"White or a color of your choice in place of transparency",
		"First frame of animated files, with a note",
		"Compares the size of every picture before and after",
		"Batch conversion with a ZIP that keeps files of the same name apart",
	],
	howToUse: {
		name: "How to convert WebP to JPG",
		steps: [
			{ name: "Add the pictures", text: "Drop them on Choose WebP files, or paste one you copied." },
			{ name: "Lower Quality if size matters", text: "75 gives a JPG close to the size of the WebP. The list updates as you move the slider." },
			{ name: "Choose the fill color", text: "Only needed for logos and cut-outs. Photos have no transparent parts." },
			{ name: "Save", text: "Download a single JPG or the whole list as a ZIP." },
		],
	},
	faqs: [
		{ question: "Why is the JPG bigger than the WebP?", answer: "WebP is the newer format and compresses better. At quality 90 the test photo grew by 86%, at 75 by only 13%." },
		{ question: "Do I lose quality?", answer: "A little, because the picture is compressed a second time. At 90 it is hard to find even when you zoom in." },
		{ question: "JPG or PNG for a WebP picture?", answer: "JPG for photos. PNG for logos, drawings and anything with transparency." },
		{ question: "Can I use the picture I converted?", answer: "Changing the format does not change who owns it. A picture from someone else's website needs their permission, whatever the file is called." },
		{ question: "Can it convert a whole folder?", answer: "Yes. Open the folder, select all files and drop them together. They are converted one after another." },
	],
	seoDescription: "Convert WebP pictures to JPG that opens in any program. Set the quality, choose the color behind transparent areas, and convert one file or a full batch.",
};
